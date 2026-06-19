import { SR3 } from "../config";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

/** ApplicationV2 item sheet, shared by all item subtypes. */
export class SR3ItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["sr3", "sheet", "item"],
    position: { width: 520, height: 520 },
    window: { resizable: true },
    form: { submitOnChange: true }
  };

  static PARTS = {
    body: { template: "systems/sr3/templates/item/item-sheet.hbs" }
  };

  /** @override */
  async _prepareContext(options: any): Promise<any> {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;
    context.config = SR3;
    context.fields = this.item.system.schema.fields;
    context.editable = this.isEditable;

    const TextEditor = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
    context.enrichedDescription = await TextEditor.enrichHTML(this.item.system.description ?? "", {
      relativeTo: this.item
    });

    return context;
  }
}
