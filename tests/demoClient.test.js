import { test } from "node:test";
import assert from "node:assert/strict";
import { createDemoClient } from "../js/demoClient.js";
import { wrapInput } from "../js/context.js";
import { askClaude, buildRequest } from "../js/claude.js";

const ask = (text, mode = "translate") => askClaude(createDemoClient({ delayMs: 0 }), buildRequest({
  model: "sonnet", history: [], attachment: null,
  userText: wrapInput({ mode, ourLang: "ru", learning: true, text }),
}));

test("demo: Russian phrase gets a Romanian translation block", async () => {
  const r = await ask("он на улице?");
  assert.equal(r.kind, "translation");
  assert.equal(r.source_lang, "ru");
  assert.match(r.translation, /Demo/);
  assert.notEqual(r.back_translation, "");
});

test("demo: Romanian phrase is translated to our language", async () => {
  const r = await ask("A ajuns la poartă");
  assert.equal(r.source_lang, "ro");
  assert.equal(r.back_translation, "");
});

test("demo: question mode answers", async () => {
  const r = await ask("что он имеет в виду", "question");
  assert.equal(r.kind, "answer");
});
