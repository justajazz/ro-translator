// Approximate spending, counted on this phone: Claude from the token counts in each answer,
// speech from the recording length. The real balance is only visible in the consoles.
import { t } from "./i18n.js";
import { escapeHtml as e } from "./render.js";

const KEY = "rotranslator.spend";

// Dollars per million tokens: [input, output]. Cache writes cost 1.25x input, cache reads 0.1x.
const PRICES = {
  "claude-sonnet-5-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-opus-5-5": [4, 20],
};
const DEFAULT_PRICE = PRICES["claude-sonnet-5-5"];

// gpt-4o-transcribe, OpenAI's estimate per minute of audio.
const SPEECH_USD_PER_MINUTE = 0.006;

function attemptCost(u, model) {
  const [input, output] = PRICES[model] ?? DEFAULT_PRICE;
  const tokens =
    (u.input_tokens ?? 0) * input +
    (u.cache_creation_input_tokens ?? 0) * input * 1.25 +
    (u.cache_read_input_tokens ?? 0) * input * 0.1 +
    (u.output_tokens ?? 0) * output;
  return tokens / 1_000_000;
}

// With server-side fallback, usage.iterations lists every attempt; the top level covers only the last one.
export function claudeCost(usage, model) {
  if (!usage) return 0;
  if (Array.isArray(usage.iterations) && usage.iterations.length) {
    return usage.iterations.reduce((sum, it) => sum + attemptCost(it, it.model ?? model), 0);
  }
  return attemptCost(usage, model);
}

export function speechCost(ms) {
  return (ms / 60_000) * SPEECH_USD_PER_MINUTE;
}

export function monthKey(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function rollOver(spend, now) {
  const month = monthKey(now);
  if (spend?.month === month) return spend;
  const prev = spend ? { month: spend.month, claude: spend.claude, speech: spend.speech } : null;
  return { month, claude: 0, speech: 0, prev };
}

export function addSpend(spend, service, usd, now) {
  const current = rollOver(spend, now);
  return { ...current, [service]: current[service] + usd };
}

function read() {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadSpend(now = Date.now()) {
  return rollOver(read(), now);
}

export function recordSpend(service, usd, now = Date.now()) {
  const next = addSpend(read(), service, usd, now);
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the counter just stays empty.
  }
  return next;
}

export function formatUsd(usd) {
  const cents = Math.round(usd * 100);
  if (usd > 0 && cents === 0) return "< $0.01";
  return `$${(cents / 100).toFixed(2)}`;
}

export function renderSpend(spend) {
  const prev = spend.prev
    ? `<div class="note">${e(t("spendPrev"))}: ${formatUsd(spend.prev.claude + spend.prev.speech)}</div>`
    : "";
  return `<div class="spend-title">${e(t("spendTitle"))}</div>` +
    `<div class="spend-total">${formatUsd(spend.claude + spend.speech)}</div>` +
    `<div class="note">Claude ${formatUsd(spend.claude)} · ${e(t("spendSpeech"))} ${formatUsd(spend.speech)}</div>` +
    prev +
    `<div class="note">${e(t("spendNote"))}</div>`;
}
