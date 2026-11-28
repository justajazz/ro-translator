import { test } from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { MODELS, buildRequest, askClaude, TranslateError, describeError } from "../js/claude.js";

const RESULT = {
  kind: "translation", source_lang: "ru", translation: "E afară, jos?", back_translation: "Он на улице, внизу?",
  transcription: "", words: [], summary: "", recognized_text: "",
};

function messageBody({ text = JSON.stringify(RESULT), stop_reason = "end_turn" } = {}) {
  return {
    id: "msg_1", type: "message", role: "assistant", model: "claude-sonnet-5-5",
    content: [{ type: "text", text }], stop_reason, stop_sequence: null,
    usage: { input_tokens: 10, output_tokens: 10 },
  };
}

function fakeClient({ status = 200, body = messageBody(), throwNetwork = false } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), headers: new Headers(init.headers), body: JSON.parse(init.body) });
    if (throwNetwork) throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  const client = new Anthropic({ apiKey: "test", dangerouslyAllowBrowser: true, maxRetries: 0, fetch });
  return { client, calls };
}

const errorBody = (type) => ({ type: "error", error: { type, message: type } });

test("model ids", () => {
  assert.deepEqual(MODELS, { sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5", opus: "claude-opus-5-5" });
});

test("sonnet request: model, limits, effort, schema, fallback", async () => {
  const { client, calls } = fakeClient();
  await askClaude(client, buildRequest({ model: "sonnet", history: [], userText: "он на улице?", attachment: null }));
  const { body, headers } = calls[0];
  assert.equal(body.model, "claude-sonnet-5-5");
  assert.equal(body.max_tokens, 16000);
  assert.equal(body.output_config.effort, "low");
  assert.equal(body.output_config.format.type, "json_schema");
  assert.equal(body.fallbacks, "default");
  assert.match(headers.get("anthropic-beta") ?? "", /server-side-fallback-2026-07-01/);
});

test("haiku request has no fallback", async () => {
  const { client, calls } = fakeClient();
  await askClaude(client, buildRequest({ model: "haiku", history: [], userText: "x", attachment: null }));
  assert.equal(calls[0].body.model, "claude-haiku-5-5");
  assert.equal("fallbacks" in calls[0].body, false);
  assert.doesNotMatch(calls[0].headers.get("anthropic-beta") ?? "", /server-side-fallback/);
});

test("history comes before the current message", async () => {
  const { client, calls } = fakeClient();
  const history = [{ role: "user", content: "in1" }, { role: "assistant", content: "{}" }];
  await askClaude(client, buildRequest({ model: "sonnet", history, userText: "now", attachment: null }));
  const msgs = calls[0].body.messages;
  assert.equal(msgs.length, 3);
  assert.deepEqual(msgs.at(-1).content.at(-1), { type: "text", text: "now" });
});

test("image goes before the text block", async () => {
  const { client, calls } = fakeClient();
  await askClaude(client, buildRequest({ model: "sonnet", history: [], userText: "t", attachment: { kind: "image", base64: "AAAA" } }));
  const content = calls[0].body.messages.at(-1).content;
  assert.equal(content[0].type, "image");
  assert.equal(content[0].source.media_type, "image/jpeg");
  assert.equal(content.at(-1).type, "text");
});

test("pdf becomes a document block", async () => {
  const { client, calls } = fakeClient();
  await askClaude(client, buildRequest({ model: "sonnet", history: [], userText: "t", attachment: { kind: "pdf", base64: "AAAA" } }));
  const content = calls[0].body.messages.at(-1).content;
  assert.equal(content[0].type, "document");
  assert.equal(content[0].source.media_type, "application/pdf");
});

test("returns the parsed result", async () => {
  const { client } = fakeClient();
  const result = await askClaude(client, buildRequest({ model: "sonnet", history: [], userText: "x", attachment: null }));
  assert.equal(result.kind, "translation");
  assert.equal(result.translation, "E afară, jos?");
});

async function codeOf(opts) {
  const { client } = fakeClient(opts);
  try {
    await askClaude(client, buildRequest({ model: "sonnet", history: [], userText: "x", attachment: null }));
  } catch (err) {
    assert.ok(err instanceof TranslateError);
    return err.code;
  }
  assert.fail("expected an error");
}

test("refusal, cut off and bad JSON become TranslateError codes", async () => {
  assert.equal(await codeOf({ body: messageBody({ stop_reason: "refusal" }) }), "refusal");
  assert.equal(await codeOf({ body: messageBody({ stop_reason: "max_tokens" }) }), "cut_off");
  assert.equal(await codeOf({ body: messageBody({ text: "not json" }) }), "bad_json");
});

test("HTTP errors and network failure become TranslateError codes", async () => {
  assert.equal(await codeOf({ status: 401, body: errorBody("authentication_error") }), "auth");
  assert.equal(await codeOf({ status: 429, body: errorBody("rate_limit_error") }), "rate_limit");
  assert.equal(await codeOf({ status: 529, body: errorBody("overloaded_error") }), "overloaded");
  assert.equal(await codeOf({ throwNetwork: true }), "network");
});

test("error texts for the screen", () => {
  assert.equal(describeError(new TranslateError("auth")), "Your Anthropic key was rejected. Check it in Settings.");
  assert.equal(describeError(new TranslateError("network")), "No connection. Your message is kept, try again.");
  assert.equal(describeError(new Error("boom")), "Something went wrong. Try again.");
});

test("billing, missing model and too large map to their own codes", async () => {
  assert.equal(await codeOf({ status: 400, body: { type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." } } }), "no_credit");
  assert.equal(await codeOf({ status: 404, body: errorBody("not_found_error") }), "model_unavailable");
  assert.equal(await codeOf({ status: 413, body: errorBody("request_too_large") }), "too_large");
  assert.equal(describeError(new TranslateError("no_credit")), "Your Anthropic balance is empty. Add funds in the Anthropic Console.");
});
