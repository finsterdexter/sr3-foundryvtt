/**
 * System Actor document. Most type-specific logic lives on the TypeDataModels
 * (see src/data-models/actor.ts); this class holds behavior common to all
 * actor types and exposes roll data for inline roll formulas.
 */
export class SR3Actor extends Actor {
  /** @override */
  getRollData(): Record<string, any> {
    const data = { ...super.getRollData() };

    // Expose attribute effective values as top-level shortcuts, e.g. `@body`.
    if (this.system.attributes) {
      for (const [key, attr] of Object.entries<any>(this.system.attributes)) {
        data[key] = attr.value ?? attr.base;
      }
    }
    if (this.system.reaction !== undefined) data.reaction = this.system.reaction;

    return data;
  }
}
