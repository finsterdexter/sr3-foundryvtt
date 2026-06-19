# Shadowrun 3rd Edition for Foundry VTT

An unofficial game **system** for [Foundry Virtual Tabletop](https://foundryvtt.com), targeting **Foundry v14** (verified) with a v13 minimum.

> Shadowrun is a trademark of The Topps Company / Catalyst Game Labs. This is a fan project, not affiliated with or licensed by the rights holders. It ships no copyrighted game text — only software scaffolding.

## Status

Early scaffold. It loads in Foundry, creates Character / NPC / Spirit actors and Skill / Weapon / Gear / Spell items, and provides editable ApplicationV2 sheets with a basic d6 attribute roll. The SR3 ruleset (dice pools, target numbers, success counting, damage resolution) is **not** implemented yet — see [AGENTS.md](./AGENTS.md) for the architecture and where to add it.

## Quick start

```sh
bun install                 # dev dependencies (sass, eslint, prettier)
bun run build               # compile scss/sr3.scss -> styles/sr3.css

# Point the linker at your Foundry user-data folder, then symlink the system in:
echo '{ "dataPath": "/path/to/FoundryUserData" }' > foundryconfig.json
bun run link                # creates <dataPath>/Data/systems/sr3 -> this repo

bun run watch               # rebuild CSS on change while you develop
```

Launch Foundry, create a world using the **Shadowrun 3rd Edition** system, and it appears. Foundry hot-reloads `.hbs`, `.json`, and `.css` on save; reload the browser (F5) after `.mjs` changes.

## Layout

| Path | What |
| --- | --- |
| `system.json` | Manifest: id, compatibility, document subtypes, token bars |
| `sr3.mjs` | ES module entry point; registers everything in `init` |
| `module/config.mjs` | `CONFIG.SR3` constants and i18n key maps |
| `module/data-models/` | `TypeDataModel` schemas (the source of truth for data) |
| `module/documents/` | Custom `Actor` / `Item` classes (behavior, roll data) |
| `module/sheets/` | `ApplicationV2` sheets |
| `module/helpers/` | Handlebars helpers, shared utilities |
| `templates/` | Handlebars templates |
| `scss/` → `styles/` | SCSS source compiled to the CSS named in `system.json` |
| `lang/en.json` | Localization strings |
| `packs/` | Compendium content (compiled from `packs/_source/`) |

See **[AGENTS.md](./AGENTS.md)** for the full architecture, conventions, and how each Foundry subsystem fits together.
