// Minimal flat ESLint config aware of Foundry's runtime globals.
export default [
  {
    files: ["**/*.mjs", "**/*.js"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "module",
      globals: {
        // Foundry core globals (a non-exhaustive set of what this system touches).
        foundry: "readonly",
        game: "writable",
        CONFIG: "writable",
        CONST: "readonly",
        Hooks: "readonly",
        Actor: "readonly",
        Item: "readonly",
        Roll: "readonly",
        ChatMessage: "readonly",
        Handlebars: "readonly",
        ui: "readonly",
        canvas: "readonly",
        fromUuid: "readonly",
        fromUuidSync: "readonly",
        globalThis: "readonly",
        // Platform globals (browser console; node process used by tools/).
        console: "readonly",
        process: "readonly"
      }
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_|^event$" }],
      "no-undef": "error",
      "prefer-const": "warn"
    }
  },
  {
    ignores: ["styles/**", "packs/**", "node_modules/**"]
  }
];
