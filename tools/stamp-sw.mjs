// Sets CACHE_VERSION in sw.js to a hash of the app files, so every change ships a new cache.
// Run after changing any app file: node tools/stamp-sw.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

export function stampFor(files) {
  const hash = createHash("sha256");
  for (const file of files.filter((f) => f !== "./").sort()) {
    hash.update(file);
    hash.update(readFileSync(new URL(file, root)));
  }
  return `rotranslator-${hash.digest("hex").slice(0, 10)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const swPath = new URL("sw.js", root);
  const sw = readFileSync(swPath, "utf8");
  const files = [...sw.match(/const APP_FILES = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const next = sw.replace(/const CACHE_VERSION = "[^"]+";/, `const CACHE_VERSION = "${stampFor(files)}";`);
  writeFileSync(swPath, next);
  console.log(next.match(/const CACHE_VERSION = "[^"]+";/)[0]);
}
