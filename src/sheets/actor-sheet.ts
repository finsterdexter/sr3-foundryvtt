import { SR3 } from "../config";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/**
 * ApplicationV2 actor sheet, shared by all actor subtypes.
 *
 * Notes on the V2 model:
 *  - The application root element IS the <form> (DocumentSheetV2 sets tag "form").
 *  - `form.submitOnChange` persists field changes automatically as long as each
 *    input has a `name` that matches a path in the data model (e.g. "system.attributes.body.base").
 *  - `actions` maps a `data-action` attribute to a handler. Handlers are invoked
 *    with `this` bound to the sheet instance and `(event, target)` arguments.
 */
export class SR3ActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["sr3", "sheet", "actor"],
    position: { width: 720, height: 760 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      rollAttribute: this._onRollAttribute,
      createItem: this._onItemCreate,
      editItem: this._onItemEdit,
      deleteItem: this._onItemDelete
    }
  };

  /** A single body part keeps the skeleton simple; split into tabs as the sheet grows. */
  static PARTS = {
    body: { template: "systems/sr3/templates/actor/actor-sheet.hbs" }
  };

  /** @override */
  async _prepareContext(options: any): Promise<any> {
    const context = await super._prepareContext(options);
    context.actor = this.actor;
    context.system = this.actor.system;
    context.config = SR3;
    context.fields = this.actor.system.schema.fields;
    context.items = this.actor.items.contents;
    context.editable = this.isEditable;

    const TextEditor = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
    context.enrichedBiography = await TextEditor.enrichHTML(this.actor.system.details?.biography ?? "", {
      secrets: this.actor.isOwner,
      relativeTo: this.actor
    });

    return context;
  }

  /* -------------------------------------------- */
  /*  Action handlers                             */
  /* -------------------------------------------- */

  /** Roll a dice pool equal to the attribute's effective value (SR3 is a d6 pool system). */
  static async _onRollAttribute(this: SR3ActorSheet, _event: Event, target: HTMLElement): Promise<void> {
    const key = target.dataset.attribute as string;
    const pool = this.actor.system.attributes?.[key]?.value ?? 0;
    const roll = await new Roll(`${Math.max(pool, 1)}d6`).evaluate();
    const label = game.i18n.localize((SR3.attributes as Record<string, string>)[key] ?? key);
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: game.i18n.format("SR3.Chat.testFlavor", { name: this.actor.name, label })
    });
  }

  static async _onItemCreate(this: SR3ActorSheet, _event: Event, target: HTMLElement): Promise<void> {
    const type = target.dataset.type ?? "gear";
    const name = game.i18n.format("DOCUMENT.New", { type: game.i18n.localize(`TYPES.Item.${type}`) });
    const [item] = await this.actor.createEmbeddedDocuments("Item", [{ name, type }]);
    item?.sheet.render(true);
  }

  static async _onItemEdit(this: SR3ActorSheet, _event: Event, target: HTMLElement): Promise<void> {
    this._getItem(target)?.sheet.render(true);
  }

  static async _onItemDelete(this: SR3ActorSheet, _event: Event, target: HTMLElement): Promise<void> {
    await this._getItem(target)?.delete();
  }

  /** Resolve the embedded Item from the nearest `[data-item-id]` ancestor. */
  _getItem(target: HTMLElement): any {
    const li = target.closest<HTMLElement>("[data-item-id]");
    return this.actor.items.get(li?.dataset.itemId);
  }
}
