// Settings in localStorage. Any storage failure falls back to defaults instead of breaking the app.

const KEY = "rotranslator.settings";

export const DEFAULT_SETTINGS = Object.freeze({
  anthropicKey: "",
  openaiKey: "",
  model: "sonnet",
  autoSpeak: false,
  learning: false,
  demo: false,
  lockCredentialId: "",
  uiLang: "en",
});

export function loadSettings() {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: keep working with the values in memory.
  }
  return next;
}
