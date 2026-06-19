/**
 * Shadowrun 3rd Edition — Foundry VTT system entry point.
 *
 * Registered in system.json under `esmodules`. Foundry loads this module once
 * during boot; everything else is wired up from the lifecycle hooks below.
 *
 * Hook order (relevant subset):
 *   init      -> register config, document classes, data models, sheets
 *   i18nInit  -> localization tables are available
 *   setup     -> after init, before the canvas/world is ready
 *   ready     -> world fully loaded; safe to touch documents
 */
import { SR3 } from "./module/config.mjs";
import { actorDataModels, itemDataModels } from "./module/data-models/index.mjs";
import { SR3Actor } from "./module/documents/actor.mjs";
import { SR3Item } from "./module/documents/item.mjs";
import { SR3ActorSheet } from "./module/sheets/actor-sheet.mjs";
import { SR3ItemSheet } from "./module/sheets/item-sheet.mjs";
import { registerHandlebarsHelpers } from "./module/helpers/handlebars.mjs";

Hooks.once("init", () => {
  console.log("SR3 | Initializing the Shadowrun 3rd Edition system");

  // Expose system config and a small API surface for macros/modules.
  CONFIG.SR3 = SR3;
  game.sr3 = { documents: { SR3Actor, SR3Item }, config: SR3 };

  // Custom Document classes.
  CONFIG.Actor.documentClass = SR3Actor;
  CONFIG.Item.documentClass = SR3Item;

  // System Data Models (these replace the legacy template.json).
  CONFIG.Actor.dataModels = actorDataModels;
  CONFIG.Item.dataModels = itemDataModels;

  // Initiative: SR3 uses a d6 step system; @reaction is exposed via getRollData().
  CONFIG.Combat.initiative = { formula: "1d6 + @reaction", decimals: 0 };

  // Token resource bars and tracked values per actor type.
  CONFIG.Actor.trackableAttributes = {
    character: { bar: ["condition.physical", "condition.stun"], value: ["essence", "magic"] },
    npc: { bar: ["condition.physical", "condition.stun"], value: [] },
    spirit: { bar: ["condition.physical", "condition.stun"], value: ["force"] }
  };

  registerHandlebarsHelpers();

  // Register sheets (v13+ namespaced collections). makeDefault makes ours the
  // default for the listed subtypes; we never registered V1 core sheets for them.
  const { Actors, Items } = foundry.documents.collections;
  Actors.registerSheet("sr3", SR3ActorSheet, {
    types: ["character", "npc", "spirit"],
    makeDefault: true,
    label: "SR3.System.Name"
  });
  Items.registerSheet("sr3", SR3ItemSheet, {
    types: ["skill", "weapon", "gear", "spell"],
    makeDefault: true,
    label: "SR3.System.Name"
  });
});

Hooks.once("ready", () => {
  console.log("SR3 | Shadowrun 3rd Edition system ready");
});
