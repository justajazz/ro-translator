// Speech recognition through OpenAI. The service detects the language by itself.
import { extensionFor } from "../recorder.js";
import { t } from "../i18n.js";

const URL = "https://api.openai.com/v1/audio/transcriptions";
const MODEL = "gpt-4o-transcribe";
// The hint keeps Romanian in Latin letters: without it a short Romanian phrase spoken with an accent
// can come back as Russian-looking Cyrillic ("Бинне ад свинит" for "Bine ați venit").
const HINT = "The speaker talks Russian, Ukrainian or Romanian. Write Romanian in Latin letters with diacritics (ă, â, î, ș, ț), never in Cyrillic. " +
  "Romanian phrases: Bună ziua. Bine ați venit. Aici. Mulțumesc. Cât costă? Unde este?";

// OpenAI error replies (401 and others) come without CORS headers, so the browser reports them as a
// failed fetch. Online, a failed fetch therefore most likely means a bad key, not a missing connection.
export async function transcribeOpenAI(blob, { apiKey, fetch = globalThis.fetch, online = globalThis.navigator?.onLine !== false }) {
  const form = new FormData();
  form.append("file", blob, `speech.${extensionFor(blob.type || "")}`);
  form.append("model", MODEL);
  form.append("prompt", HINT);

  let response;
  try {
    response = await fetch(URL, { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: form });
  } catch {
    throw new Error(t(online ? "err_openai_unreachable" : "err_network"));
  }
  if (response.status === 401 || response.status === 403) throw new Error(t("err_openai_auth"));
  if (response.status === 429) throw new Error(t("err_rate_limit"));
  if (!response.ok) throw new Error(t("err_speech_failed"));
  const data = await response.json();
  return String(data.text ?? "").trim();
}
