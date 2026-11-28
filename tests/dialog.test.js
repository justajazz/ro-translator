import { test } from "node:test";
import assert from "node:assert/strict";
import { renderDialog } from "../js/dialog.js";

test("dialog shows the title, an input with the value, and the buttons", () => {
  const html = renderDialog({
    title: "Зберегти цей чат як",
    value: "Ana",
    buttons: [{ label: "Скасувати", value: "cancel" }, { label: "OK", value: "ok", kind: "primary" }],
  });
  assert.match(html, /role="dialog"/);
  assert.match(html, /Зберегти цей чат як/);
  assert.match(html, /<input class="sheet-input"[^>]*value="Ana"/);
  assert.match(html, /data-value="cancel">Скасувати</);
  assert.match(html, /class="sheet-btn primary" data-value="ok">OK</);
});

test("dialog without a value has no input", () => {
  assert.doesNotMatch(renderDialog({ title: "Delete?", value: null, buttons: [] }), /<input/);
});

test("dialog escapes the title and the value", () => {
  const html = renderDialog({ title: "<b>x</b>", value: '"><img src=x>', buttons: [] });
  assert.doesNotMatch(html, /<b>x<\/b>|<img src=x>/);
  assert.match(html, /&lt;b&gt;x/);
});
