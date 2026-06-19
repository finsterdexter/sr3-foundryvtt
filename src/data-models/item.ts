import { SR3 } from "../config";

const fields = foundry.data.fields;

/** Fields shared by every Item subtype. */
export class SR3ItemBase extends foundry.abstract.TypeDataModel {
  static defineSchema(): Record<string, any> {
    return {
      description: new fields.HTMLField({ required: false, blank: true }),
      source: new fields.StringField({ required: false, blank: true })
    };
  }
}

/** An active, knowledge, or language skill with a numeric rating. */
export class SR3Skill extends SR3ItemBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.rating = new fields.NumberField({ required: true, integer: true, min: 0, initial: 1 });
    schema.linkedAttribute = new fields.StringField({
      required: true,
      blank: false,
      initial: "quickness",
      choices: Object.keys(SR3.attributes)
    });
    schema.specialization = new fields.StringField({ required: false, blank: true });
    schema.category = new fields.StringField({
      required: true,
      blank: false,
      initial: "active",
      choices: ["active", "knowledge", "language"]
    });
    return schema;
  }
}

/** A weapon with an SR3 damage code (e.g. "6M") and optional ammo track. */
export class SR3Weapon extends SR3ItemBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.damage = new fields.StringField({ required: true, blank: false, initial: "6M" });
    schema.skill = new fields.StringField({ required: false, blank: true });
    schema.reach = new fields.NumberField({ required: true, integer: true, initial: 0 });
    schema.mode = new fields.StringField({ required: false, blank: true });
    schema.ammo = new fields.SchemaField({
      value: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      max: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 })
    });
    return schema;
  }
}

/** Generic gear/equipment with quantity, rating, weight, and cost. */
export class SR3Gear extends SR3ItemBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.quantity = new fields.NumberField({ required: true, integer: true, min: 0, initial: 1 });
    schema.rating = new fields.NumberField({ required: false, integer: true, min: 0, initial: 0 });
    schema.weight = new fields.NumberField({ required: false, min: 0, initial: 0 });
    schema.cost = new fields.NumberField({ required: false, min: 0, initial: 0 });
    return schema;
  }
}

/** A spell with category, type (Mana/Physical), Force, and drain code. */
export class SR3Spell extends SR3ItemBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.category = new fields.StringField({
      required: true,
      blank: false,
      initial: "combat",
      choices: ["combat", "detection", "health", "illusion", "manipulation"]
    });
    schema.type = new fields.StringField({
      required: true,
      blank: false,
      initial: "M",
      choices: ["M", "P"]
    });
    schema.force = new fields.NumberField({ required: true, integer: true, min: 1, initial: 1 });
    schema.drain = new fields.StringField({ required: true, blank: false, initial: "+1M" });
    schema.target = new fields.StringField({ required: false, blank: true });
    return schema;
  }
}
