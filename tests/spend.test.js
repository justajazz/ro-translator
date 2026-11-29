import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { claudeCost, speechCost, addSpend, loadSpend, recordSpend, formatUsd, renderSpend, monthKey } from "../js/spend.js";
import { askClaude } from "../js/claude.js";
import { setLang } from "../js/i18n.js";

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
}

beforeEach(() => { globalThis.localStorage = memoryStorage(); });
afterEach(() => setLang("en"));

const NOV = new Date(2026, 10, 29).getTime();
const DEC = new Date(2026, 11, 2).getTime();

test("Claude cost follows the model price per million tokens", () => {
  const usage = { input_tokens: 1_000_000, output_tokens: 100_000 };
  assert.equal(claudeCost(usage, "claude-sonnet-5-5"), 2 + 1);
  assert.equal(claudeCost(usage, "claude-opus-5-5"), 4 + 2);
  assert.ok(Math.abs(claudeCost(usage, "claude-haiku-5-5") - 0.15) < 1e-9);
});

test("Claude cost counts cache tokens and every fallback attempt", () => {
  assert.equal(claudeCost({ input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 1_000_000, cache_read_input_tokens: 1_000_000 }, "claude-sonnet-5-5"), 2.5 + 0.2);
  const usage = {
    input_tokens: 1_000_000, output_tokens: 0,
    iterations: [
      { type: "message", model: "claude-opus-5-5", input_tokens: 1_000_000, output_tokens: 0 },
      { type: "fallback_message", model: "claude-sonnet-5-5", input_tokens: 1_000_000, output_tokens: 0 },
    ],
  };
  assert.equal(claudeCost(usage, "claude-sonnet-5-5"), 4 + 2);
});

test("unknown model or missing usage", () => {
  assert.equal(claudeCost(undefined, "claude-sonnet-5-5"), 0);
  assert.equal(claudeCost({ input_tokens: 1_000_000, output_tokens: 0 }, "claude-something-new"), 2);
});

test("speech costs about $0.006 a minute", () => {
  assert.ok(Math.abs(speechCost(60_000) - 0.006) < 1e-12);
  assert.ok(Math.abs(speechCost(5_000) - 0.0005) < 1e-12);
});

test("spending adds up within a month and rolls over to the next", () => {
  let s = addSpend(null, "claude", 0.5, NOV);
  s = addSpend(s, "speech", 0.01, NOV);
  s = addSpend(s, "claude", 0.25, NOV);
  assert.deepEqual(s, { month: "2026-11", claude: 0.75, speech: 0.01, prev: null });
  s = addSpend(s, "claude", 0.1, DEC);
  assert.deepEqual(s, { month: "2026-12", claude: 0.1, speech: 0, prev: { month: "2026-11", claude: 0.75, speech: 0.01 } });
  assert.equal(monthKey(NOV), "2026-11");
});

test("recordSpend persists and loadSpend rolls a stale month over", () => {
  recordSpend("claude", 0.3, NOV);
  assert.deepEqual(loadSpend(NOV), { month: "2026-11", claude: 0.3, speech: 0, prev: null });
  assert.deepEqual(loadSpend(DEC), { month: "2026-12", claude: 0, speech: 0, prev: { month: "2026-11", claude: 0.3, speech: 0 } });
});

test("broken storage never breaks the app", () => {
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.doesNotThrow(() => recordSpend("claude", 0.1, NOV));
  assert.deepEqual(loadSpend(NOV), { month: "2026-11", claude: 0, speech: 0, prev: null });
});

test("amounts are shown in dollars", () => {
  assert.equal(formatUsd(0), "$0.00");
  assert.equal(formatUsd(0.004), "< $0.01");
  assert.equal(formatUsd(1.236), "$1.24");
});

test("spending block shows this month, the services and last month", () => {
  const html = renderSpend({ month: "2026-12", claude: 0.42, speech: 0.03, prev: { month: "2026-11", claude: 1.1, speech: 0.1 } });
  assert.match(html, /\$0\.45/);
  assert.match(html, /Claude \$0\.42/);
  assert.match(html, /\$0\.03/);
  assert.match(html, /Last month: \$1\.20/);
  setLang("uk");
  assert.match(renderSpend({ month: "2026-12", claude: 0, speech: 0, prev: null }), /Витрати цього місяця/);
  assert.doesNotMatch(renderSpend({ month: "2026-12", claude: 0, speech: 0, prev: null }), /Минулого місяця/);
});

test("askClaude reports usage even when the answer can't be read", async () => {
  const seen = [];
  const client = { beta: { messages: { create: async () => ({
    model: "claude-sonnet-5-5", stop_reason: "end_turn", usage: { input_tokens: 10, output_tokens: 5 },
    content: [{ type: "text", text: "not json" }],
  }) } } };
  await assert.rejects(askClaude(client, { model: "claude-sonnet-5-5" }, { onUsage: (u, m) => seen.push([u.input_tokens, m]) }));
  assert.deepEqual(seen, [[10, "claude-sonnet-5-5"]]);
});
