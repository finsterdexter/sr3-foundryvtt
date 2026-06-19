#!/usr/bin/env bun
/**
 * Symlinks the built `dist/` directory into your Foundry user-data
 * `Data/systems/sr3` folder. Run `bun run build` first (and `bun run watch:js`
 * + `bun run watch:css` while developing); Foundry hot-reloads .hbs/.json/.css.
 *
 * Configure the Foundry data path one of two ways:
 *   1. Env var:   FOUNDRY_DATA=/path/to/FoundryUserData bun run link
 *   2. JSON file: create foundryconfig.json -> { "dataPath": "/path/to/FoundryUserData" }
 *
 * `dataPath` is the folder that CONTAINS the `Data` directory.
 */
import { existsSync, readFileSync, mkdirSync, symlinkSync, lstatSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const CONFIG_FILE = "foundryconfig.json";
let dataPath = process.env.FOUNDRY_DATA;

if (!dataPath && existsSync(CONFIG_FILE)) {
  dataPath = JSON.parse(readFileSync(CONFIG_FILE, "utf8")).dataPath;
}

if (!dataPath) {
  console.error(`No Foundry data path configured.

Set the FOUNDRY_DATA environment variable, or create ${CONFIG_FILE}:
  { "dataPath": "/absolute/path/to/FoundryUserData" }

(dataPath is the directory that contains Foundry's "Data" folder.)`);
  process.exit(1);
}

const source = resolve("dist");
if (!existsSync(source)) {
  console.error("dist/ not found — run `bun run build` first, then `bun run link`.");
  process.exit(1);
}

const systemsDir = join(dataPath, "Data", "systems");
const linkPath = join(systemsDir, "sr3");

mkdirSync(systemsDir, { recursive: true });

// Remove any existing link/dir at the target before re-linking.
try {
  lstatSync(linkPath);
  rmSync(linkPath, { recursive: true, force: true });
} catch {
  /* nothing there yet */
}

symlinkSync(source, linkPath, process.platform === "win32" ? "junction" : "dir");
console.log(`Linked ${source}\n     -> ${linkPath}`);
