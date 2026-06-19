/**
 * System Item document. Holds behavior common to all item types; per-type data
 * lives on the TypeDataModels (see src/data-models/item.ts).
 */
export class SR3Item extends Item {
  /** @override */
  getRollData(): Record<string, any> {
    const data = { ...super.getRollData() };
    // Allow item roll formulas to reference the owning actor, e.g. `@actor.body`.
    if (this.actor) data.actor = this.actor.getRollData();
    return data;
  }
}
