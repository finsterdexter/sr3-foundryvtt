# Shadowrun 3rd Edition for Foundry VTT

An unofficial game **system** for [Foundry Virtual Tabletop](https://foundryvtt.com), targeting **Foundry v14** (verified) with a v13 minimum.

> Shadowrun is a trademark of The Topps Company / Catalyst Game Labs. This is a fan project, not affiliated with or licensed by the rights holders. It ships no copyrighted game text — only software scaffolding.

## Status

Early scaffold. It loads in Foundry, creates Character / NPC / Spirit actors and Skill / Weapon / Gear / Spell items, and provides editable ApplicationV2 sheets with a basic d6 attribute roll. The SR3 ruleset (dice pools, target numbers, success counting, damage resolution) is **not** implemented yet — see [AGENTS.md](./AGENTS.md) for the architecture and where to add it.

## Quick start

```sh
bun install                 # typescript, vite, vite-plugin-static-copy, sass, prettier
bun run build               # bundle src/sr3.ts + compile CSS + copy assets -> dist/

# Point the linker at your Foundry user-data folder, then symlink dist/ in:
echo '{ "dataPath": "/path/to/FoundryUserData" }' > foundryconfig.json
bun run link                # creates <dataPath>/Data/systems/sr3 -> ./dist

bun run watch:js            # rebuild dist/ on TS change ) run both while
bun run watch:css           # rebuild CSS on change       ) developing
```

Launch Foundry, create a world using the **Shadowrun 3rd Edition** system, and it appears. Foundry hot-reloads `.hbs`, `.json`, and `.css`; reload the browser (F5) to pick up rebuilt TypeScript.

## Layout

| Path | What |
| --- | --- |
| `system.json` | Manifest: id, compatibility, document subtypes, token bars |
| `tsconfig.json` / `vite.config.ts` | TypeScript config + Vite bundle/copy to `dist/` |
| `src/sr3.ts` | Entry point; registers everything in `init` |
| `src/config.ts` | `CONFIG.SR3` constants and i18n key maps |
| `src/data-models/` | `TypeDataModel` schemas (the source of truth for data) |
| `src/documents/` | Custom `Actor` / `Item` classes (behavior, roll data) |
| `src/sheets/` | `ApplicationV2` sheets |
| `src/helpers/` | Handlebars helpers, shared utilities |
| `src/types/` | Ambient Foundry type shims |
| `templates/` | Handlebars templates |
| `scss/` → `styles/` | SCSS source compiled to the CSS named in `system.json` |
| `lang/en.json` | Localization strings |
| `packs/` | Compendium content (compiled from `packs/_source/`) |
| `dist/` | Build output (git-ignored): the runnable system you link into Foundry |

See **[AGENTS.md](./AGENTS.md)** for the full architecture, conventions, and how each Foundry subsystem fits together.
