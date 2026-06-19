/**
 * System Actor document. Most type-specific logic lives on the TypeDataModels
 * (see module/data-models/actor.mjs); this class holds behavior common to all
 * actor types and exposes roll data for inline roll formulas.
 */
export class SR3Actor extends Actor {
  /** @override */
  getRollData() {
    const data = { ...super.getRollData() };

    // Expose attribute effective values as top-level shortcuts, e.g. `@body`.
    if (this.system.attributes) {
      for (const [key, attr] of Object.entries(this.system.attributes)) {
        data[key] = attr.value ?? attr.base;
      }
    }
    if (this.system.reaction !== undefined) data.reaction = this.system.reaction;

    return data;
  }
}
