import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

/**
 * Bundles the TypeScript entry (src/sr3.ts) to dist/sr3.mjs and copies the static
 * runtime assets alongside it, producing a complete, ready-to-symlink system in dist/.
 *
 * CSS is built separately by `sass` (see package.json `build:css`); this config
 * only bundles JS and copies the already-compiled styles/ directory.
 */
export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    target: "es2022",
    lib: {
      entry: "src/sr3.ts",
      formats: ["es"],
      fileName: () => "sr3.mjs"
    },
    rollupOptions: {
      output: { entryFileNames: "sr3.mjs" }
    }
  },
  plugins: [
    viteStaticCopy({
      targets: [
        { src: "system.json", dest: "." },
        { src: "templates", dest: "." },
        { src: "lang", dest: "." },
        { src: "styles", dest: "." },
        { src: "packs", dest: "." },
        { src: "assets", dest: "." },
        { src: "LICENSE", dest: "." },
        { src: "README.md", dest: "." }
      ]
    })
  ]
});
