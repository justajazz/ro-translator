import { test } from "node:test";
import assert from "node:assert/strict";
import { SYSTEM_PROMPT } from "../js/prompt.js";

test("prompt explains voice input and where the restored text goes", () => {
  assert.match(SYSTEM_PROMPT, /input_method: voice/);
  assert.match(SYSTEM_PROMPT, /Бинне ад свинит/);
  assert.match(SYSTEM_PROMPT, /VOICE INPUT[\s\S]*recognized_text/);
});
