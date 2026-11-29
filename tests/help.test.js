import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { helpSections, renderHelp, renderWelcome, needsWelcome } from "../js/help.js";
import { setLang } from "../js/i18n.js";

afterEach(() => setLang("en"));

test("help sections in order", () => {
  assert.deepEqual(helpSections().map((s) => s.title), [
    "Translate", "Ask Claude", "Paste a chat", "Photo or PDF", "Learning Aa", "Save a chat", "Speak and copy", "Usage counter",
  ]);
});

test("Ask Claude example starts with ?", () => {
  assert.match(helpSections().find((s) => s.title === "Ask Claude").example, /^\?/);
});

test("help follows the interface language", () => {
  setLang("uk");
  assert.equal(helpSections()[0].title, "Переклад");
  assert.match(renderHelp(), /Переклад/);
});

test("welcome is shown until there is a key or demo mode", () => {
  assert.equal(needsWelcome({ anthropicKey: "", demo: false }), true);
  assert.equal(needsWelcome({ anthropicKey: "", demo: true }), false);
  assert.equal(needsWelcome({ anthropicKey: "sk-ant-x", demo: false }), false);
});

test("welcome has the two buttons and the help link", () => {
  const html = renderWelcome();
  assert.match(html, /Add API keys/);
  assert.match(html, /Try demo/);
  assert.match(html, /How it works/);
  assert.match(html, /data-action="welcome-keys"/);
  assert.match(html, /data-action="welcome-demo"/);
  assert.match(html, /data-action="welcome-help"/);
});

test("help ends with links to the repository and the manual", () => {
  const html = renderHelp();
  assert.match(html, /href="https:\/\/github\.com\/justajazz\/ro-translator"[^>]*rel="noopener"/);
  assert.match(html, /MANUAL\.uk\.md|MANUAL\.ru\.md/);
  setLang("uk");
  assert.match(renderHelp(), /Код та інструкції/);
});

import { existsSync } from "node:fs";

test("help and welcome in Romanian", () => {
  setLang("ro");
  assert.equal(helpSections()[0].title, "Traducere");
  assert.equal(helpSections().length, 8);
  assert.match(renderWelcome(), /Adaugă cheile API/);
});

test("help links the manual in every language, and the files exist", () => {
  const html = renderHelp();
  for (const lang of ["en", "uk", "ru", "ro"]) {
    assert.match(html, new RegExp(`blob/main/MANUAL\.${lang}\.md`), lang);
    assert.ok(existsSync(new URL(`../MANUAL.${lang}.md`, import.meta.url)), `MANUAL.${lang}.md`);
  }
});
