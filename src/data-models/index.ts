import { SR3Character, SR3NPC, SR3Spirit } from "./actor";
import { SR3Skill, SR3Weapon, SR3Gear, SR3Spell } from "./item";

/** Maps Actor subtype id -> TypeDataModel. Assigned to `CONFIG.Actor.dataModels`. */
export const actorDataModels = {
  character: SR3Character,
  npc: SR3NPC,
  spirit: SR3Spirit
};

/** Maps Item subtype id -> TypeDataModel. Assigned to `CONFIG.Item.dataModels`. */
export const itemDataModels = {
  skill: SR3Skill,
  weapon: SR3Weapon,
  gear: SR3Gear,
  spell: SR3Spell
};

export * from "./actor";
export * from "./item";
