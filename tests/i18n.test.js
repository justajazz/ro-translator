import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, setLang, getLang, t } from "../js/i18n.js";
import { describeError, TranslateError } from "../js/claude.js";
import { renderTurn } from "../js/render.js";
import { loadSettings } from "../js/settings.js";

afterEach(() => setLang("en"));

test("English and Ukrainian have the same keys", () => {
  assert.deepEqual(Object.keys(STRINGS.uk).sort(), Object.keys(STRINGS.en).sort());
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
