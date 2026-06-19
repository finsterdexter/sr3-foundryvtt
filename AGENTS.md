# AGENTS.md — Shadowrun 3rd Edition system for Foundry VTT

This file documents the architecture of this Foundry VTT **game system** and the
conventions for working in it. `CLAUDE.md` is a symlink to this file.

- **Target:** Foundry VTT **v14** (verified), **v13** minimum (`system.json` → `compatibility`).
- **Language:** modern JavaScript ES modules (`.mjs`). No bundler — Foundry loads
  the modules directly; see [Build & dev workflow](#build--dev-workflow).
- **System id:** `sr3`. All runtime paths are `systems/sr3/...`.

---

## 1. What a "system" is

Foundry separates **core** (the VTT engine), **systems** (define a game's rules and
data — exactly one per world), and **modules** (optional add-ons). We are building a
system. A system's job is to teach Foundry:

1. **What data** Actors and Items hold → **Data Models**.
2. **How that data behaves** → custom **Document** classes.
3. **How users see and edit it** → **Sheet** applications + **templates**.
4. **Metadata & wiring** → the `system.json` manifest + the `init` hook.

The three pillars form a triad you will touch constantly:

```
Document (Actor/Item)  ── owns ──►  system: DataModel instance   ── rendered by ──►  Sheet (ApplicationV2)
   behavior, methods                 schema-validated data                            UI + user actions
```

Data lives on `document.system`, which is an instance of the `TypeDataModel`
registered for that document's subtype. The sheet reads from it and writes back
through form inputs whose `name` attributes are data paths (`system.attributes.body.base`).

---

## 2. Boot lifecycle & hooks

Foundry fires global `Hooks` during boot. The order that matters here:

| Hook | When | We use it for |
| --- | --- | --- |
| `init` | Engine up, no world data yet | Register config, document classes, data models, sheets, HBS helpers |
| `i18nInit` | Localization tables loaded | Localize any config label maps if needed |
| `setup` | After init, before canvas | Cross-document setup |
| `ready` | World fully loaded | Migrations, anything that reads documents |

Everything is wired from [`sr3.mjs`](./sr3.mjs) (the `esmodules` entry). Registration
**must** happen in `init` — `CONFIG` is read by core right after `init`. Example from
this codebase:

```js
Hooks.once("init", () => {
  CONFIG.SR3 = SR3;                       // our config object, reachable as CONFIG.SR3
  CONFIG.Actor.documentClass = SR3Actor;  // custom Document behavior
  CONFIG.Item.documentClass  = SR3Item;
  CONFIG.Actor.dataModels = actorDataModels; // { character, npc, spirit }
  CONFIG.Item.dataModels  = itemDataModels;  // { skill, weapon, gear, spell }
  // ... initiative, trackable token bars, HBS helpers, sheet registration ...
});
```

---

## 3. Directory map

```
system.json              Manifest. Declares subtypes, compatibility, token bars, files.
sr3.mjs                  Entry module (esmodules). Registers everything in `init`.
module/
  config.mjs             CONFIG.SR3 — constants & i18n key maps (single source of truth).
  data-models/
    actor.mjs            SR3ActorBase + character/npc/spirit TypeDataModels.
    item.mjs             SR3ItemBase + skill/weapon/gear/spell TypeDataModels.
    index.mjs            actorDataModels / itemDataModels maps for CONFIG.
  documents/
    actor.mjs            SR3Actor extends Actor (getRollData, shared behavior).
    item.mjs             SR3Item  extends Item.
  sheets/
    actor-sheet.mjs      SR3ActorSheet (ApplicationV2, all actor types).
    item-sheet.mjs       SR3ItemSheet  (ApplicationV2, all item types).
  helpers/
    handlebars.mjs       Registers `eq`, `concat` HBS helpers.
templates/
  actor/actor-sheet.hbs  Actor sheet body (single PART).
  item/item-sheet.hbs    Item sheet body (single PART).
scss/sr3.scss            Styles, scoped under `.sr3`. Compiled to ↓
styles/sr3.css           Generated — referenced by system.json. Do not hand-edit.
lang/en.json             Localization. Keys: TYPES.*, SR3.*.
packs/                   Compendium content (LevelDB; author from packs/_source/).
tools/link-system.mjs    Symlinks this repo into Foundry's Data/systems/sr3.
```

---

## 4. The manifest — `system.json`

The authoritative description of the package. Key fields we set:

- `id` — must equal the folder name (`sr3`) and the `systems/sr3/...` paths.
- `compatibility.{minimum,verified,maximum}` — core enforces min/max hard.
- `esmodules` — `["sr3.mjs"]`. ES module entry points (preferred over `scripts`).
- `styles` — `["styles/sr3.css"]` (the compiled CSS, not the SCSS).
- `languages` — localization files.
- `documentTypes` — **declares subtypes** and per-type `htmlFields` / `filePathFields`
  for server-side sanitization. In v13+ this replaces a separate `template.json`.
  Every subtype here must have a matching entry in `CONFIG.{Actor,Item}.dataModels`.
- `grid`, `initiative`, `primaryTokenAttribute`, `secondaryTokenAttribute` — gameplay
  defaults. Token attributes are dotted paths into `system` (e.g. `condition.physical`).

> When you add or rename a subtype, update **three** places: `system.json`
> `documentTypes`, the data model file, and the `*DataModels` map in `data-models/index.mjs`
> (plus `lang/en.json` `TYPES.*`). Keep them in lockstep.

---

## 5. Data Models — the heart of the system

A subtype's data shape is a `foundry.abstract.TypeDataModel` subclass. `static
defineSchema()` returns a map of field instances from `foundry.data.fields`. This gives
**server-side validation**, automatic casting, default values, and migration hooks —
no `template.json` needed.

### Field types (from `foundry.data.fields`)

| Field | Use |
| --- | --- |
| `StringField` | text; `{ blank, choices, initial }` |
| `NumberField` | numbers; `{ integer, min, max, initial }` |
| `BooleanField` | flags |
| `HTMLField` | rich text (declare in `system.json` `htmlFields` so it's sanitized) |
| `SchemaField` | nested object of more fields |
| `ArrayField(inner)` | ordered list |
| `SetField`, `ObjectField` | sets / freeform objects |
| `FilePathField` | media path; `{ categories: ["IMAGE"] }` |
| `DocumentIdField`, `ForeignDocumentField` | references to other documents |

### Pattern used here

Base classes hold shared fields; subtypes call `super.defineSchema()` and extend:

```js
export class SR3ActorBase extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    const attributes = {};
    for (const key of Object.keys(SR3.attributes)) attributes[key] = attributeField();
    return { attributes: new fields.SchemaField(attributes), /* condition, details, ... */ };
  }
}

export class SR3Character extends SR3ActorBase {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.metatype = new foundry.data.fields.StringField({ blank: false, initial: "Human" });
    // To add a field to an inherited SchemaField, reach into `.fields`:
    schema.details.fields.biography = new foundry.data.fields.HTMLField({ blank: true });
    return schema;
  }
}
```

### Data preparation pipeline

Foundry calls these on every document, in order, on load and after every update.
Put **derived/computed** values here, never store them as editable fields:

1. `prepareBaseData()` — base values, before embedded Items & Active Effects apply.
2. *(core applies Active Effects)*
3. `prepareDerivedData()` — final computed values; safe to read everything.

```js
prepareDerivedData() {
  for (const attr of Object.values(this.attributes)) attr.value = attr.base + attr.mod;
  this.reaction = Math.floor((this.attributes.quickness.value + this.attributes.intelligence.value) / 2);
}
```

`this` is the data model; `this.parent` is the owning Document. Derived properties
(like `value`, `reaction`) are **not** in the schema, so they are never persisted —
recomputed each cycle. That is the intended pattern.

### Migrations

When you change a schema shape, override `static migrateData(source)` to transform old
stored data **before** validation. Keep migrations forever (worlds upgrade from any
version). Heavy, document-touching migrations go in a `ready`-hook routine gated on a
stored version setting.

---

## 6. Documents

`SR3Actor`/`SR3Item` extend the core `Actor`/`Item`. Keep them thin — type-specific
data logic belongs on the data models; these hold **behavior** common across subtypes
(roll data, helper methods, overrides of `prepareData`, `_preCreate`, etc.).

```js
export class SR3Actor extends Actor {
  getRollData() {
    const data = { ...super.getRollData() };
    for (const [k, a] of Object.entries(this.system.attributes ?? {})) data[k] = a.value ?? a.base;
    return data; // enables @body, @reaction in roll formulas
  }
}
```

---

## 7. Sheets — ApplicationV2

Sheets use the **ApplicationV2** framework (`foundry.applications.*`), not the legacy
`FormApplication`. The base classes:

- `foundry.applications.sheets.ActorSheetV2` / `ItemSheetV2`
- mixed with `foundry.applications.api.HandlebarsApplicationMixin` for HBS rendering.

Key static config:

```js
export class SR3ActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["sr3", "sheet", "actor"],
    position: { width: 720, height: 760 },
    form: { submitOnChange: true },          // auto-save on input change
    actions: { rollAttribute: this._onRollAttribute, createItem: this._onItemCreate }
  };
  static PARTS = { body: { template: "systems/sr3/templates/actor/actor-sheet.hbs" } };

  async _prepareContext(options) {           // build the template render context
    const ctx = await super._prepareContext(options);
    ctx.system = this.actor.system;
    ctx.fields = this.actor.system.schema.fields;
    return ctx;
  }

  static async _onRollAttribute(event, target) { /* `this` is the sheet instance */ }
}
```

Things to know:

- **The root element is the `<form>`.** Inputs persist automatically when
  `form.submitOnChange` is set and their `name` is a valid data path
  (`name="system.attributes.body.base"`). No manual `_updateObject` (that was V1).
- **`actions`** maps a DOM `data-action="rollAttribute"` to a handler. Handlers are
  called as `handler.call(sheetInstance, event, target)`, where `target` is the
  element bearing `data-action`. We reference handlers as `this._onX` inside the
  static `DEFAULT_OPTIONS` initializer — in a static field, `this` is the class, and
  static **methods** are already defined at that point. Use **non-private** static
  methods (a private `#method` would throw on the `this`-rebinding call).
- **`PARTS`** are template fragments; `HandlebarsApplicationMixin` loads them
  automatically (no `loadTemplates` needed unless you use `{{> partials}}`). We use a
  single `body` part now; split into multiple parts + a tab nav (`static TABS`,
  `tabGroups`, `changeTab`) as sheets grow.
- **Rich text:** HTMLFields render via the `<prose-mirror name="..." value="...">`
  custom element, which submits through the form. Enriched display HTML comes from
  `TextEditor.enrichHTML(...)` in `_prepareContext`.
- **Registration** (in `init`), using the v13+ namespaced collections:
  ```js
  const { Actors, Items } = foundry.documents.collections;
  Actors.registerSheet("sr3", SR3ActorSheet, { types: ["character","npc","spirit"], makeDefault: true });
  ```

---

## 8. Templates & Handlebars

Plain Handlebars under `templates/`. Conventions:

- Reference templates by full system path: `systems/sr3/templates/...`.
- Localize with `{{localize "SR3.Key"}}` / `{{localize (concat "TYPES.Item." item.type)}}`.
- Bind inputs by data path in `name`; read with `{{system.x.y}}`.
- Custom helpers live in `module/helpers/handlebars.mjs` (`eq`, `concat`). Foundry also
  ships many built-ins (`localize`, `numberFormat`, `selectOptions`, `formInput`,
  `formGroup`, …); prefer those before adding new helpers.
- Foundry **hot-reloads** `.hbs` on save — no rebuild needed.

---

## 9. Localization

All user-facing strings go in `lang/en.json`. Conventions:

- `TYPES.Actor.<type>` / `TYPES.Item.<type>` — Foundry auto-localizes subtype labels
  (creation dialog, sheet titles) from these keys.
- `SR3.*` namespace for everything else.
- Never hardcode display strings in `.mjs`/`.hbs`; add a key and localize.

---

## 10. Styles

- Author in `scss/sr3.scss`; **everything is scoped under `.sr3`** to avoid leaking
  into core or other systems.
- `bun run build` compiles to `styles/sr3.css` (the file named in `system.json`).
  `styles/sr3.css` is **generated** — don't hand-edit; it's git-ignored-as-output by
  convention (regenerate with the build).
- `bun run watch` rebuilds on change; Foundry hot-reloads the resulting CSS.

---

## 11. Compendium packs

- Declared in `system.json` `packs[]`. Compiled packs are LevelDB directories under
  `packs/`. Author content as JSON/YAML under `packs/_source/` and compile with the
  Foundry CLI (`@foundryvtt/foundryvtt-cli`: `fvtt package pack`). Keep `_source/` in
  git; treat compiled LevelDB as build output.
- None defined yet; add when we ship sample skills/gear/spells.

---

## 12. Dice, rolls & chat (SR3 specifics — mostly TODO)

SR3 is a **d6 dice-pool, count-successes-vs-target-number** system (with the rule of
six / exploding sixes). Current code rolls a flat `Nd6` pool for an attribute as a
placeholder. The real engine should live in `module/` (e.g. `module/dice/`), likely as:

- A custom `Roll` subclass or evaluation helper that counts successes ≥ TN and handles
  exploding 6s.
- A chat-card template + roll dialog (TN, modifiers, dice-pool source) using
  ApplicationV2 dialogs.
- Wiring from sheet `actions` and item use.

This is the main rules surface still to build. Keep formulas data-driven via
`getRollData()` (`@body`, `@reaction`, etc.).

---

## 13. Other Foundry subsystems (when needed)

- **Settings:** `game.settings.register("sr3", key, {...})` in `init`. Use a
  `systemMigrationVersion` setting to gate migrations.
- **Active Effects:** core supports them; effects modify `system` paths between
  `prepareBaseData` and `prepareDerivedData`. Design schema paths to be AE-targetable.
- **Status effects / conditions:** `CONFIG.statusEffects`.
- **Hooks for behavior:** `preCreateActor`, `createItem`, `renderSR3ActorSheet`, etc.
- **Combat/initiative:** `CONFIG.Combat.initiative`; subclass `Combat`/`Combatant` for
  SR3's multi-pass initiative when we get there.

---

## Build & dev workflow

```sh
bun install            # sass, eslint, prettier (dev only; runtime is pure ESM)
bun run build          # scss/sr3.scss -> styles/sr3.css
bun run watch          # CSS rebuild on change
bun run lint           # eslint (Foundry globals pre-declared in eslint.config.mjs)
bun run format         # prettier
bun run link           # symlink repo -> <FoundryData>/Data/systems/sr3
```

Configure the link target via `FOUNDRY_DATA` env var or `foundryconfig.json`
(`{ "dataPath": "..." }`; see `foundryconfig.example.json`). `foundryconfig.json` is
git-ignored.

**Hot reload:** Foundry watches the linked folder and live-reloads `.hbs`, `.json`,
and `.css`. JavaScript (`.mjs`) changes require a browser reload (F5). This is why we
don't run a bundler — native ESM + Foundry's watcher already gives a fast loop.

**Adding a bundler later:** if we need npm dependencies, tree-shaking, or TypeScript,
introduce Vite/Rollup that outputs a single bundle to `dist/`, point `esmodules` at it,
and link `dist/` instead of the repo root (copying static assets in). Documented here
so the choice is deliberate, not assumed.

---

## Conventions for this codebase

1. **Data models are the source of truth.** Add data there first; sheets and templates
   follow. Never persist derived values — compute them in `prepareDerivedData`.
2. **Keep documents thin**, data models typed, sheets presentational.
3. **One config object** (`CONFIG.SR3` from `module/config.mjs`) for constants and i18n
   key maps. Reference it, don't duplicate literals.
4. **Subtype changes touch four files in lockstep:** `system.json` `documentTypes`, the
   data-model file, `data-models/index.mjs`, `lang/en.json` `TYPES.*`.
5. **Localize everything** user-facing.
6. **Scope all CSS under `.sr3`.**
7. **Namespaced Foundry APIs** (`foundry.applications.*`, `foundry.documents.collections.*`,
   `foundry.data.fields.*`) — the un-namespaced globals are deprecated and disappear.
8. **Verify against a running Foundry v14** before claiming a UI/data change works —
   schema validation and sheet rendering fail loudly at runtime, not at lint time.

---

## References

- System Development: https://foundryvtt.com/article/system-development/
- System Data Models: https://foundryvtt.com/article/system-data-models/
- Module Sub-Types: https://foundryvtt.com/article/module-sub-types/
- API (v14): https://foundryvtt.com/api/
- ApplicationV2 conversion guide: https://foundryvtt.wiki/en/development/guides/applicationV2-conversion-guide
- Community wiki (system dev tutorial): https://foundryvtt.wiki/en/development/guides/SD-tutorial
- Boilerplate reference system: https://github.com/asacolips-projects/boilerplate
