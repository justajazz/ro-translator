// Usage counter (GoatCounter): counts only event names, never texts, keys or languages.

export const GOATCOUNTER_CODE = ""; // set to the GoatCounter site code, e.g. "rotranslator"

export const CONSOLE_LINKS = {
  anthropic: "https://platform.claude.com/settings/keys",
  openai: "https://platform.openai.com/api-keys",
};

let enabled = false;

export function scriptAttrs(code) {
  return { src: "https://gc.zgo.at/count.js", "data-goatcounter": `https://${code}.goatcounter.com/count` };
}

export function eventFor(turn) {
  if (turn.input.attachment) return "photo";
  return turn.input.mode === "question" ? "question" : "translate";
}

export function initAnalytics(code = GOATCOUNTER_CODE) {
  if (!code || !globalThis.document) return false;
  globalThis.goatcounter = { no_onload: true };
  const script = document.createElement("script");
  const attrs = scriptAttrs(code);
  script.async = true;
  script.src = attrs.src;
  script.dataset.goatcounter = attrs["data-goatcounter"];
  script.onload = () => countEvent("open");
  document.head.append(script);
  enabled = true;
  return true;
}

export function countEvent(name) {
  if (!enabled) return;
  try {
    globalThis.goatcounter?.count?.({ path: name, title: name, event: true });
  } catch {
    // Counting must never break the app.
  }
}
