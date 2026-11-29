import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, setLang, getLang, t } from "../js/i18n.js";
import { describeError, TranslateError } from "../js/claude.js";
import { renderTurn } from "../js/render.js";
import { loadSettings } from "../js/settings.js";

afterEach(() => setLang("en"));

test("every interface language has the same keys", () => {
  assert.deepEqual(Object.keys(STRINGS).sort(), ["en", "ro", "uk"]);
  for (const lang of ["uk", "ro"]) assert.deepEqual(Object.keys(STRINGS[lang]).sort(), Object.keys(STRINGS.en).sort(), lang);
});

test("Romanian interface", () => {
  setLang("ro");
  assert.equal(getLang(), "ro");
  assert.equal(t("retry"), "Reîncearcă");
  assert.equal(t("learningToggle"), "Aa învățare");
});

import { readFileSync } from "node:fs";

test("settings screen offers Romanian and has no learning-by-default switch", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<option value="ro">Română<\/option>/);
  assert.doesNotMatch(html, /learning-check/);
});

test("t follows the current language", () => {
  assert.equal(getLang(), "en");
  assert.equal(t("retry"), "Retry");
  setLang("uk");
  assert.equal(getLang(), "uk");
  assert.equal(t("retry"), "Повторити");
});

test("unknown language falls back to English", () => {
  setLang("ru");
  assert.equal(getLang(), "en");
});

test("placeholders are filled", () => {
  assert.equal(t("deleteChat", { name: "Ana" }), "Delete “Ana”?");
  setLang("uk");
  assert.equal(t("deleteChat", { name: "Ana" }), "Видалити «Ana»?");
});

test("error texts follow the language", () => {
  setLang("uk");
  assert.equal(describeError(new TranslateError("auth")), "Ключ Anthropic відхилено. Перевірте його в налаштуваннях.");
});

test("rendered turns follow the language", () => {
  setLang("uk");
  const html = renderTurn({
    id: "t1", convId: "c", createdAt: 1, input: { text: "x", mode: "translate", attachment: null },
    historyText: "", result: null, error: "e", fullTranslation: null,
  }, { learning: false });
  assert.match(html, />Повторити</);
});

test("interface language defaults to Ukrainian", () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  assert.equal(loadSettings().uiLang, "uk");
});

test("menu of a saved chat: rename, copy, delete in every language", () => {
  const keys = ["rename", "makeCopy", "deleteAction", "promptCopyName", "copyName", "toastChatCopied", "ariaChatOptions"];
  for (const lang of ["en", "uk", "ro"]) {
    for (const k of keys) assert.ok(STRINGS[lang][k], `${lang}.${k}`);
  }
  setLang("uk");
  assert.equal(t("copyName", { name: "Аптека" }), "Аптека (копія)");
  setLang("en");
});
