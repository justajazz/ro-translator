import { test } from "node:test";
import assert from "node:assert/strict";
import { pickMimeType, extensionFor, MIN_RECORDING_MS, isTooShort } from "../js/recorder.js";
import { transcribeOpenAI } from "../js/stt/openai.js";
import { getTranscriber } from "../js/stt/index.js";

test("first supported mime type is used", () => {
  assert.equal(pickMimeType((t) => t === "audio/mp4"), "audio/mp4");
  assert.equal(pickMimeType(() => true), "audio/webm;codecs=opus");
  assert.equal(pickMimeType(() => false), "");
});

test("file extension follows the mime type", () => {
  assert.equal(extensionFor("audio/mp4"), "mp4");
  assert.equal(extensionFor("audio/webm;codecs=opus"), "webm");
  assert.equal(extensionFor(""), "webm");
});

test("recordings under half a second are too short", () => {
  assert.equal(MIN_RECORDING_MS, 500);
  assert.equal(isTooShort(300), true);
  assert.equal(isTooShort(800), false);
});

function fakeFetch(status, body) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  return { fetch, calls };
}

test("OpenAI request: url, key, model, hint, file name", async () => {
  const { fetch, calls } = fakeFetch(200, { text: "Bună ziua" });
  const blob = new Blob(["x"], { type: "audio/webm" });
  const text = await transcribeOpenAI(blob, { apiKey: "sk-test", fetch });
  assert.equal(text, "Bună ziua");
  const { url, init } = calls[0];
  assert.equal(url, "https://api.openai.com/v1/audio/transcriptions");
  assert.equal(init.method, "POST");
  assert.equal(init.headers.Authorization, "Bearer sk-test");
  const form = init.body;
  assert.equal(form.get("model"), "gpt-4o-transcribe");
  assert.match(form.get("prompt"), /Russian, Ukrainian or Romanian/);
  assert.match(form.get("prompt"), /Romanian in Latin letters/);
  assert.match(form.get("prompt"), /Bine ați venit/);
  assert.equal(form.get("file").name, "speech.webm");
});

test("OpenAI 401 gives a readable error", async () => {
  const { fetch } = fakeFetch(401, { error: { message: "bad key" } });
  await assert.rejects(
    transcribeOpenAI(new Blob(["x"], { type: "audio/mp4" }), { apiKey: "bad", fetch }),
    { message: "Your OpenAI key was rejected. Check it in Settings." },
  );
});

test("OpenAI unreachable while offline gives the connection error", async () => {
  const fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(
    transcribeOpenAI(new Blob(["x"]), { apiKey: "k", fetch, online: false }),
    { message: "No connection. Your message is kept, try again." },
  );
});

test("OpenAI unreachable while online points at the key (error replies lack CORS headers)", async () => {
  const fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(
    transcribeOpenAI(new Blob(["x"]), { apiKey: "k", fetch, online: true }),
    { message: "Couldn't reach OpenAI. Check your OpenAI key in Settings, or try again." },
  );
});

test("missing OpenAI key is reported before any request", async () => {
  const transcribe = getTranscriber({ openaiKey: "" });
  await assert.rejects(transcribe(new Blob(["x"])), { message: "Add your OpenAI key in Settings to use the microphone." });
});
