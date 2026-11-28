import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { icon, ICONS } from "../js/icons.js";
import { renderTurn, renderConversationList } from "../js/render.js";
import { renderHelp } from "../js/help.js";

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FF0B}]/u;

test("icons are outline SVGs drawn with the text color", () => {
  const svg = icon("camera");
  assert.match(svg, /^<svg /);
  assert.match(svg, /stroke="currentColor"/);
  assert.match(svg, /fill="none"/);
  assert.match(svg, /aria-hidden="true"/);
});

test("every button icon exists", () => {
  for (const name of ["menu", "plus", "bookmark", "camera", "mic", "stop", "send", "settings", "copy", "volume", "close", "back", "dots", "external", "file", "chevron"]) {
    assert.ok(ICONS[name], `missing icon ${name}`);
  }
  assert.throws(() => icon("nope"));
});

test("index.html uses no emoji for controls", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, EMOJI);
});

test("rendered turns and chat list use SVG icons, not emoji", () => {
  const html = renderTurn({
    id: "t1", convId: "c", createdAt: 1, input: { text: "он на улице?", mode: "translate", attachment: { kind: "pdf", name: "a.pdf", thumb: null } },
    historyText: "", result: { kind: "translation", source_lang: "ru", translation: "E afară?", back_translation: "x", transcription: "", words: [], summary: "", recognized_text: "" },
    error: null, fullTranslation: null,
  }, { learning: false });
  assert.doesNotMatch(html, EMOJI);
  assert.match(html, /<svg /);
  assert.doesNotMatch(renderConversationList([{ id: "a", title: "A", updatedAt: 1 }], "a"), /⋮/);
});

test("help shows icons instead of emoji", () => {
  const html = renderHelp();
  assert.doesNotMatch(html, EMOJI);
  assert.match(html, /<svg /);
});
