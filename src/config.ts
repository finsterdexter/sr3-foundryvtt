/**
 * System-wide configuration object, assigned to `CONFIG.SR3` during the `init` hook.
 *
 * Keep gameplay-tuning constants and i18n key maps here so the rest of the code
 * (data models, sheets, dice) can read from a single source of truth. Values that
 * are i18n keys (e.g. "SR3.Attr.body") are localized lazily at render time.
 */
export const SR3 = {
  id: "sr3",

  /** The six core Shadowrun attributes, in canonical sheet order. */
  attributes: {
    body: "SR3.Attr.body",
    quickness: "SR3.Attr.quickness",
    strength: "SR3.Attr.strength",
    charisma: "SR3.Attr.charisma",
    intelligence: "SR3.Attr.intelligence",
    willpower: "SR3.Attr.willpower"
  },

  /** Abbreviations for compact display. */
  attributeAbbreviations: {
    body: "SR3.Attr.bodyAbbr",
    quickness: "SR3.Attr.quicknessAbbr",
    strength: "SR3.Attr.strengthAbbr",
    charisma: "SR3.Attr.charismaAbbr",
    intelligence: "SR3.Attr.intelligenceAbbr",
    willpower: "SR3.Attr.willpowerAbbr"
  },

  /** Item subtypes mapped to their localized labels. */
  itemTypes: {
    skill: "TYPES.Item.skill",
    weapon: "TYPES.Item.weapon",
    gear: "TYPES.Item.gear",
    spell: "TYPES.Item.spell"
  },

  /** Default size (in boxes) of each condition-monitor track. */
  conditionMonitor: {
    physical: 10,
    stun: 10
  }
};
