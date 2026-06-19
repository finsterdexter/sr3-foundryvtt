/**
 * Minimal ambient declarations for the Foundry VTT runtime globals this system
 * references. These keep `tsc --noEmit` green without depending on the (still
 * in-flux for v13/v14) community `fvtt-types` package.
 *
 * Everything is intentionally loose (`any`). Replace with `fvtt-types` later for
 * real type-checking against the Foundry API. The `var` form is required so the
 * names are reachable both bare and via `globalThis`.
 */
export {};

declare global {
  var foundry: any;
  var game: any;
  var CONFIG: any;
  var CONST: any;
  var Hooks: any;
  var Handlebars: any;
  var Roll: any;
  var ChatMessage: any;
  var ui: any;
  var canvas: any;
  var TextEditor: any;

  // Document base classes we extend.
  class Actor {
    constructor(...args: any[]);
    [key: string]: any;
  }
  class Item {
    constructor(...args: any[]);
    [key: string]: any;
  }
}
