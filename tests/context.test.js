import { test } from "node:test";
import assert from "node:assert/strict";
import { HISTORY_LIMIT, detectMode, nextOurLang, buildHistory, wrapInput } from "../js/context.js";

test("question mode strips the leading ?", () => {
  assert.deepEqual(detectMode("? что он имеет в виду"), { mode: "question", text: "что он имеет в виду" });
});

test("a trailing ? stays a translation", () => {
  assert.deepEqual(detectMode("он на улице?"), { mode: "translate", text: "он на улице?" });
});

test("our language follows our last phrase only", () => {
  assert.equal(nextOurLang("ru", "uk"), "uk");
  assert.equal(nextOurLang("uk", "ro"), "uk");
  assert.equal(nextOurLang("uk", "other"), "uk");
  assert.equal(nextOurLang("uk", "ru"), "ru");
});

const turn = (i, result = { kind: "translation", translation: `t${i}` }) => ({
  id: `id${i}`, createdAt: i, historyText: `in${i}`, result,
});

test("history keeps the last 30 turns as user/assistant pairs", () => {
  assert.equal(HISTORY_LIMIT, 30);
  const turns = Array.from({ length: 40 }, (_, i) => turn(i + 1));
  const history = buildHistory(turns);
  assert.equal(history.length, 60);
  assert.deepEqual(history[0], { role: "user", content: "in11" });
  assert.equal(history[1].role, "assistant");
  assert.deepEqual(JSON.parse(history[1].content), turns[10].result);
});

test("history skips turns without a result and stays alternating", () => {
  const turns = [turn(1), turn(2, null), turn(3)];
  const history = buildHistory(turns);
  assert.deepEqual(history.map((m) => m.role), ["user", "assistant", "user", "assistant"]);
  assert.equal(history[2].content, "in3");
});

test("history is ordered by createdAt", () => {
  const history = buildHistory([turn(5), turn(2)]);
  assert.equal(history[0].content, "in2");
});

test("wrapInput puts settings and input in tagged blocks", () => {
  const text = wrapInput({ mode: "translate", ourLang: "ru", learning: true, text: "A ajuns" });
  assert.match(text, /mode: translate/);
  assert.match(text, /our_language: ru/);
  assert.match(text, /learning: on/);
  assert.match(text, /<input>\nA ajuns\n<\/input>/);
  assert.match(wrapInput({ mode: "question", ourLang: "uk", learning: false, text: "x" }), /learning: off/);
});

import { markInterrupted, MAX_INPUT_CHARS, checkInputLength, capRecognized } from "../js/context.js";

test("turns left without result or error become interrupted", () => {
  const turns = [turn(1), { ...turn(2, null), error: null }, { ...turn(3, null), error: "old" }];
  const out = markInterrupted(turns, "Interrupted");
  assert.equal(out[0].error ?? null, null);
  assert.equal(out[1].error, "Interrupted");
  assert.equal(out[2].error, "old");
});

test("history never repeats recognized_text from the assistant JSON", () => {
  const t = turn(1, { kind: "document", summary: "s", recognized_text: "x".repeat(5000) });
  const history = buildHistory([t]);
  assert.equal(JSON.parse(history[1].content).recognized_text, undefined);
});

test("recognized text kept in history is capped", () => {
  assert.equal(capRecognized("a".repeat(10)), "a".repeat(10));
  const long = capRecognized("b".repeat(5000));
  assert.ok(long.length <= 3001);
  assert.ok(long.endsWith("…"));
});

test("huge pastes are refused before any request", () => {
  assert.equal(MAX_INPUT_CHARS, 8000);
  assert.equal(checkInputLength("x".repeat(8000)), true);
  assert.equal(checkInputLength("x".repeat(8001)), false);
});

test("voice input is marked for Claude, typed input is not", () => {
  assert.match(wrapInput({ mode: "translate", ourLang: "ru", learning: false, text: "x", voice: true }), /input_method: voice/);
  assert.doesNotMatch(wrapInput({ mode: "translate", ourLang: "ru", learning: false, text: "x" }), /input_method/);
});
