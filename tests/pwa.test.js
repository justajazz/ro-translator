import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

function appFiles() {
  const src = read("sw.js");
  const list = src.match(/const APP_FILES = \[([\s\S]*?)\];/)[1];
  return [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function jsFiles(dir = "js/") {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? jsFiles(`${dir}${d.name}/`) : [`${dir}${d.name}`]);
}

test("service worker has a cache version", () => {
  assert.match(read("sw.js"), /const CACHE_VERSION = "rotranslator-[0-9a-f]{10}";/);
});

test("every cached file exists", () => {
  for (const file of appFiles().filter((f) => f !== "./")) {
    assert.ok(existsSync(new URL(file, root)), `missing ${file}`);
  }
});

test("every app script, the styles and the icons are cached", () => {
  const cached = new Set(appFiles());
  for (const file of [...jsFiles(), "./", "index.html", "css/app.css", "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png"]) {
    assert.ok(cached.has(file), `not cached: ${file}`);
  }
});

test("manifest is installable", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.name, "RoTranslator");
  assert.equal(m.display, "standalone");
  assert.equal(m.start_url, "./");
  assert.ok(m.icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable"));
});

test("index.html links the manifest and the apple icon", () => {
  const html = read("index.html");
  assert.match(html, /rel="manifest" href="manifest.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="icons\/apple-touch-icon.png"/);
});

test("activation deletes only this app's caches", () => {
  assert.match(read("sw.js"), /k\.startsWith\("rotranslator-"\)/);
});

test("install bypasses the HTTP cache", () => {
  assert.match(read("sw.js"), /cache: "reload"/);
});

test("cache version matches the current app files (run: node tools/stamp-sw.mjs)", async () => {
  const { stampFor } = await import("../tools/stamp-sw.mjs");
  const version = read("sw.js").match(/const CACHE_VERSION = "([^"]+)";/)[1];
  assert.equal(version, stampFor(appFiles()));
});
