import { test } from "node:test";
import assert from "node:assert/strict";
import { GOATCOUNTER_CODE, scriptAttrs, eventFor, initAnalytics, countEvent, CONSOLE_LINKS } from "../js/analytics.js";

const turn = (mode, attachment = null) => ({ input: { text: "x", mode, attachment } });

test("counter code is set and an empty code turns it off", () => {
  assert.equal(GOATCOUNTER_CODE, "rotranslator");
  assert.equal(initAnalytics(""), false);
  assert.doesNotThrow(() => countEvent("translate"));
});

test("script attributes point at the site's counter", () => {
  assert.deepEqual(scriptAttrs("rotranslator"), {
    src: "https://gc.zgo.at/count.js",
    "data-goatcounter": "https://rotranslator.goatcounter.com/count",
  });
});

test("events carry only the kind of use", () => {
  assert.equal(eventFor(turn("translate")), "translate");
  assert.equal(eventFor(turn("question")), "question");
  assert.equal(eventFor(turn("translate", { kind: "image" })), "photo");
  assert.equal(eventFor(turn("translate", { kind: "pdf" })), "photo");
});

test("console links", () => {
  assert.deepEqual(CONSOLE_LINKS, {
    anthropic: "https://platform.claude.com/settings/keys",
    openai: "https://platform.openai.com/api-keys",
  });
});
