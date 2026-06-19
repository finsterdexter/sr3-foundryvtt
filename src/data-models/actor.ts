import { SR3 } from "../config";

const fields = foundry.data.fields;

/**
 * A single attribute: an editable `base` plus a transient `mod` from effects/gear.
 * The effective `value` is computed in {@link SR3ActorBase#prepareDerivedData}.
 */
function attributeField(initial = 1): any {
  return new fields.SchemaField({
    base: new fields.NumberField({ required: true, integer: true, min: 0, initial }),
    mod: new fields.NumberField({ required: true, integer: true, initial: 0 })
  });
}

/** A {value, max} pair, used for condition-monitor damage tracks. */
function trackField(max: number): any {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
    max: new fields.NumberField({ required: true, integer: true, min: 0, initial: max })
  });
}

/**
 * Shared schema and derivation for every Actor subtype. Concrete subtypes call
 * `super.defineSchema()` and extend the returned object with their own fields.
 */
export class SR3ActorBase extends foundry.abstract.TypeDataModel {
  static defineSchema(): Record<string, any> {
    const attributes: Record<string, any> = {};
    for (const key of Object.keys(SR3.attributes)) attributes[key] = attributeField();

    return {
      attributes: new fields.SchemaField(attributes),
      condition: new fields.SchemaField({
        physical: trackField(SR3.conditionMonitor.physical),
        stun: trackField(SR3.conditionMonitor.stun)
      }),
      initiative: new fields.SchemaField({
        dice: new fields.NumberField({ required: true, integer: true, min: 1, initial: 1 })
      }),
      details: new fields.SchemaField({
        notes: new fields.HTMLField({ required: false, blank: true })
      })
    };
  }

  /** Runs before embedded Items and Active Effects are prepared. */
  prepareBaseData(): void {
    for (const attr of Object.values<any>(this.attributes)) attr.mod ??= 0;
  }

  /** Runs after embedded data and effects; safe to read final attribute values here. */
  prepareDerivedData(): void {
    for (const attr of Object.values<any>(this.attributes)) {
      attr.value = attr.base + attr.mod;
    }
    // SR3 core rule: Reaction = (Quickness + Intelligence) / 2, rounded down.
    this.reaction = Math.floor((this.attributes.quickness.value + this.attributes.intelligence.value) / 2);
  }
}

/** A player character. */
export class SR3Character extends SR3ActorBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.metatype = new fields.StringField({ required: true, blank: false, initial: "Human" });
    schema.essence = new fields.NumberField({ required: true, min: 0, initial: 6 });
    schema.magic = new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 });
    schema.karma = new fields.SchemaField({
      good: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      pool: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      total: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 })
    });
    schema.details.fields.biography = new fields.HTMLField({ required: false, blank: true });
    return schema;
  }
}

/** A non-player character / grunt. */
export class SR3NPC extends SR3ActorBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.professionalRating = new fields.NumberField({ required: true, integer: true, min: 0, initial: 2 });
    schema.details.fields.biography = new fields.HTMLField({ required: false, blank: true });
    return schema;
  }
}

/** A summoned spirit / elemental, rated by Force. */
export class SR3Spirit extends SR3ActorBase {
  static defineSchema(): Record<string, any> {
    const schema = super.defineSchema();
    schema.force = new fields.NumberField({ required: true, integer: true, min: 1, initial: 3 });
    schema.spiritType = new fields.StringField({ required: false, blank: true, initial: "" });
    schema.details.fields.biography = new fields.HTMLField({ required: false, blank: true });
    return schema;
  }

  prepareDerivedData(): void {
    super.prepareDerivedData();
    // Spirits derive many attributes from Force in SR3; seed the common ones.
    for (const attr of Object.values<any>(this.attributes)) {
      if (attr.base === 0) attr.value = this.force + attr.mod;
    }
  }
}
