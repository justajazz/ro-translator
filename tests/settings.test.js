import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../js/settings.js";

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

beforeEach(() => { globalThis.localStorage = memoryStorage(); });

test("defaults", () => {
  assert.deepEqual(DEFAULT_SETTINGS, {
    anthropicKey: "", openaiKey: "", model: "sonnet", autoSpeak: false, demo: false, lockCredentialId: "", uiLang: "uk",
  });
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
});

test("saveSettings merges and persists", () => {
  saveSettings({ model: "haiku" });
  const s = saveSettings({ autoSpeak: true });
  assert.equal(s.model, "haiku");
  assert.equal(s.autoSpeak, true);
  assert.deepEqual(loadSettings(), s);
});

test("throwing localStorage gives defaults without an exception", () => {
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
  assert.doesNotThrow(() => saveSettings({ model: "opus" }));
});

test("broken JSON gives defaults", () => {
  localStorage.setItem("rotranslator.settings", "{not json");
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
});

test("learning is not a setting: every chat opens with it on", () => {
  assert.equal("learning" in DEFAULT_SETTINGS, false);
});
