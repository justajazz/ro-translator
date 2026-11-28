import { test } from "node:test";
import assert from "node:assert/strict";
import { pickVoice, speak } from "../js/tts.js";

test("exact ro-RO voice wins", () => {
  assert.equal(pickVoice([{ lang: "en-US" }, { lang: "ro_RO" }, { lang: "ro-RO" }]).lang, "ro-RO");
});

test("any Romanian voice is the fallback", () => {
  assert.equal(pickVoice([{ lang: "ro" }]).lang, "ro");
  assert.equal(pickVoice([{ lang: "ro_RO" }]).lang, "ro_RO");
});

test("no Romanian voice gives null", () => {
  assert.equal(pickVoice([{ lang: "ru-RU" }]), null);
  assert.equal(pickVoice([]), null);
});

test("speak returns false without speechSynthesis", () => {
  assert.equal(speak("Bună"), false);
});
