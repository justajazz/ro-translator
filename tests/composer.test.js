import { test } from "node:test";
import assert from "node:assert/strict";
import { isSendKey } from "../js/composer.js";

const key = (over = {}) => ({ key: "Enter", shiftKey: false, ctrlKey: false, metaKey: false, isComposing: false, ...over });

test("on a computer Enter sends", () => {
  assert.equal(isSendKey(key(), { touch: false }), true);
});

test("on a computer Shift+Enter makes a new line", () => {
  assert.equal(isSendKey(key({ shiftKey: true }), { touch: false }), false);
});

test("Ctrl+Enter and Cmd+Enter send on a computer and on a phone", () => {
  for (const touch of [false, true]) {
    assert.equal(isSendKey(key({ ctrlKey: true }), { touch }), true);
    assert.equal(isSendKey(key({ metaKey: true }), { touch }), true);
  }
});

test("on a phone plain Enter makes a new line", () => {
  assert.equal(isSendKey(key(), { touch: true }), false);
});

test("Enter that confirms a word in an input method does not send", () => {
  assert.equal(isSendKey(key({ isComposing: true }), { touch: false }), false);
});

test("other keys do not send", () => {
  assert.equal(isSendKey(key({ key: "a" }), { touch: false }), false);
});
