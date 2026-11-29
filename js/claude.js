// Builds the Claude request, calls it and turns the answer or the failure into something the screen can show.
// The SDK is not imported here: the app loads it only when sending, so the app still opens offline.
import { SYSTEM_PROMPT, RESPONSE_SCHEMA } from "./prompt.js";
import { t } from "./i18n.js";

export const MODELS = { sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5", opus: "claude-opus-5-5" };

const FALLBACK_BETA = "server-side-fallback-2026-07-01";

export class TranslateError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = "TranslateError";
    this.code = code;
  }
}

function attachmentBlock(attachment) {
  if (attachment.kind === "image") {
    return { type: "image", source: { type: "base64", media_type: "image/jpeg", data: attachment.base64 } };
  }
  return { type: "document", source: { type: "base64", media_type: "application/pdf", data: attachment.base64 } };
}

export function buildRequest({ model, history, userText, attachment }) {
  const content = [];
  if (attachment) content.push(attachmentBlock(attachment));
  content.push({ type: "text", text: userText });

  const params = {
    model: MODELS[model] ?? MODELS.sonnet,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [...history, { role: "user", content }],
    output_config: { effort: "low", format: { type: "json_schema", schema: RESPONSE_SCHEMA } },
  };
  if (params.model !== MODELS.haiku) {
    params.betas = [FALLBACK_BETA];
    params.fallbacks = "default";
  }
  return params;
}

function toTranslateError(err) {
  if (err instanceof TranslateError) return err;
  const status = err?.status;
  if (status === 401 || status === 403) return new TranslateError("auth");
  if (status === 400 && /credit balance/i.test(err?.message ?? "")) return new TranslateError("no_credit");
  if (status === 404) return new TranslateError("model_unavailable");
  if (status === 413) return new TranslateError("too_large");
  if (status === 429) return new TranslateError("rate_limit");
  if (status === 529 || status === 503) return new TranslateError("overloaded");
  const name = err?.constructor?.name ?? "";
  if (status === undefined && (name.includes("Connection") || err instanceof TypeError)) {
    return new TranslateError("network");
  }
  return new TranslateError("unknown", err?.message ?? String(err));
}

// onUsage gets the token counts of every answer, also one that is refused or unreadable: it is billed.
export async function askClaude(client, params, { onUsage } = {}) {
  let response;
  try {
    response = await client.beta.messages.create(params);
  } catch (err) {
    throw toTranslateError(err);
  }
  try {
    onUsage?.(response.usage, response.model ?? params.model);
  } catch {
    // The counter must never break a translation.
  }
  if (response.stop_reason === "refusal") throw new TranslateError("refusal");
  if (response.stop_reason === "max_tokens") throw new TranslateError("cut_off");
  const text = response.content.find((block) => block.type === "text")?.text ?? "";
  try {
    return JSON.parse(text);
  } catch {
    throw new TranslateError("bad_json");
  }
}

const CODES = new Set(["auth", "no_credit", "model_unavailable", "too_large", "network", "rate_limit", "overloaded", "refusal", "cut_off", "bad_json", "unknown"]);

export function describeError(err) {
  return t(`err_${CODES.has(err?.code) ? err.code : "unknown"}`);
}
