/**
 * Registers the small set of Handlebars helpers used by system templates.
 * Called once during the `init` hook.
 */
export function registerHandlebarsHelpers(): void {
  // Strict equality, usable as a subexpression: {{#if (eq a b)}}
  Handlebars.registerHelper("eq", (a: unknown, b: unknown) => a === b);

  // Concatenate strings: {{localize (concat "TYPES.Item." item.type)}}
  // Handlebars passes an options object as the final argument; drop it.
  Handlebars.registerHelper("concat", (...args: unknown[]) => args.slice(0, -1).join(""));
}
