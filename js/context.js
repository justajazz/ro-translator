// Conversation logic that does not touch the browser: input mode, our language, history for Claude.

export const HISTORY_LIMIT = 30;
export const MAX_INPUT_CHARS = 8000;
const RECOGNIZED_LIMIT = 3000;

export function checkInputLength(text) {
  return text.length <= MAX_INPUT_CHARS;
}

// Keeps history small: long document text stays in history only as its beginning.
export function capRecognized(text) {
  return text.length > RECOGNIZED_LIMIT ? `${text.slice(0, RECOGNIZED_LIMIT)}…` : text;
}

// A turn saved before its answer arrived (the phone closed the app) can never finish by itself.
export function markInterrupted(turns, message) {
  return turns.map((t) => (t.result || t.error ? t : { ...t, error: message }));
}

function historyResult(result) {
  const { recognized_text, ...rest } = result;
  return rest;
}

export function detectMode(text) {
  const trimmed = text.trimStart();
  if (trimmed.startsWith("?")) {
    return { mode: "question", text: trimmed.slice(1).trim() };
  }
  return { mode: "translate", text };
}

export function nextOurLang(current, sourceLang) {
  return sourceLang === "ru" || sourceLang === "uk" ? sourceLang : current;
}

export function buildHistory(turns, limit = HISTORY_LIMIT) {
  return turns
    .filter((t) => t.result)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-limit)
    .flatMap((t) => [
      { role: "user", content: t.historyText },
      { role: "assistant", content: JSON.stringify(historyResult(t.result)) },
    ]);
}

export function wrapInput({ mode, ourLang, learning, text, voice = false }) {
  return [
    "<settings>",
    `mode: ${mode}`,
    `our_language: ${ourLang}`,
    `learning: ${learning ? "on" : "off"}`,
    ...(voice ? ["input_method: voice"] : []),
    "</settings>",
    "<input>",
    text,
    "</input>",
  ].join("\n");
}
