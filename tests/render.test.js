import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, renderTurn, renderConversationList } from "../js/render.js";

const result = (over = {}) => ({
  kind: "translation", source_lang: "ru", translation: "E afară, jos?", back_translation: "Он на улице, внизу?",
  transcription: "е афарэ́, жос", words: [], summary: "", recognized_text: "", ...over,
});
const turn = (over = {}) => ({
  id: "t1", convId: "c1", createdAt: 1,
  input: { text: "он на улице?", mode: "translate", attachment: null },
  historyText: "", result: result(), error: null, fullTranslation: null, ...over,
});

test("escapeHtml escapes markup characters", () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
});

test("untrusted text is shown as text, not markup", () => {
  const evil = "<img src=x onerror=alert(1)>";
  const html = renderTurn(turn({ input: { text: evil, mode: "translate", attachment: null }, result: result({ translation: evil }) }), { learning: false });
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;img/);
});

test("our phrase: RU tag, green block, back-translation", () => {
  const html = renderTurn(turn(), { learning: false });
  assert.match(html, /class="tag">RU</);
  assert.match(html, /class="tr"/);
  assert.match(html, /class="tr-text">E afară, jos\?</);
  assert.match(html, /class="back">Он на улице, внизу\?</);
  assert.match(html, /data-action="copy" data-turn-id="t1"/);
  assert.match(html, /data-action="speak" data-turn-id="t1"/);
});

test("Ukrainian phrase gets a UA tag", () => {
  assert.match(renderTurn(turn({ result: result({ source_lang: "uk" }) }), { learning: false }), /class="tag">UA</);
});

test("their phrase: RO tag, purple block with the translation, speak button on the original", () => {
  const html = renderTurn(turn({
    input: { text: "A ajuns", mode: "translate", attachment: null },
    result: result({ source_lang: "ro", translation: "Приехал.", back_translation: "", transcription: "а ажу́нс" }),
  }), { learning: false });
  assert.match(html, /class="tag">RO</);
  assert.match(html, /class="tr tr-ro"><div class="tr-text">Приехал\.</);
  assert.match(html, /data-action="copy" data-turn-id="t1"/);
  assert.match(html, /data-action="speak-source" data-turn-id="t1"/);
  assert.doesNotMatch(html, /data-action="speak"/);
  assert.doesNotMatch(html, /class="minor"/);
});

test("learning off hides transcriptions", () => {
  const html = renderTurn(turn(), { learning: false });
  assert.doesNotMatch(html, /class="tc"|class="tr-tc"/);
});

test("learning on shows transcriptions and words", () => {
  const ours = renderTurn(turn({ result: result({ words: [{ word: "jos", meaning: "внизу" }] }) }), { learning: true });
  assert.match(ours, /class="tr-tc">\[е афарэ́, жос\]</);
  assert.match(ours, /class="words"/);
  assert.match(ours, /jos/);
  const theirs = renderTurn(turn({
    input: { text: "A ajuns", mode: "translate", attachment: null },
    result: result({ source_lang: "ro", translation: "Приехал.", back_translation: "", transcription: "а ажу́нс" }),
  }), { learning: true });
  assert.match(theirs, /class="tc">\[а ажу́нс\]</);
});

test("answer: Claude block without the green block", () => {
  const html = renderTurn(turn({
    input: { text: "? что он имеет в виду", mode: "question", attachment: null },
    result: result({ kind: "answer", translation: "«jos» значит «внизу».", back_translation: "" }),
  }), { learning: false });
  assert.match(html, /class="claude"/);
  assert.match(html, />Claude</);
  assert.doesNotMatch(html, /class="tr"/);
});

test("document: summary and Full translation button, then the full text", () => {
  const doc = turn({
    input: { text: "", mode: "translate", attachment: { kind: "pdf", name: "letter.pdf", thumb: null } },
    result: result({ kind: "document", source_lang: "ro", translation: "", summary: "Счёт за газ, оплатить до 10.12." }),
  });
  const html = renderTurn(doc, { learning: false });
  assert.match(html, /class="doc"/);
  assert.match(html, /Счёт за газ/);
  assert.match(html, /data-action="full" data-turn-id="t1">Full translation</);
  const full = renderTurn({ ...doc, fullTranslation: "Полный текст" }, { learning: false });
  assert.doesNotMatch(full, /data-action="full"/);
  assert.match(full, /Полный текст/);
});

test("photo turn shows the thumbnail and a readable translation", () => {
  const html = renderTurn(turn({
    input: { text: "", mode: "translate", attachment: { kind: "image", name: "sign.jpg", thumb: "data:image/jpeg;base64,AAA" } },
    result: result({ source_lang: "ro", translation: "Выход", back_translation: "" }),
  }), { learning: false });
  assert.match(html, /<img class="thumb" src="data:image\/jpeg;base64,AAA"/);
  assert.match(html, /<button class="thumb-btn" data-action="view-image" data-turn-id="t1"/);
  assert.match(html, /class="tr tr-ro"><div class="tr-text">Выход</);
});

test("error: message and Retry, input still visible", () => {
  const html = renderTurn(turn({ result: null, error: "No connection. Your message is kept, try again." }), { learning: false });
  assert.match(html, /class="err"/);
  assert.match(html, /No connection/);
  assert.match(html, /data-action="retry" data-turn-id="t1">Retry</);
  assert.match(html, /он на улице\?/);
});

test("pending turn shows Translating…", () => {
  assert.match(renderTurn(turn({ result: null }), { learning: false }), /Translating…/);
});

test("conversation list escapes titles and marks the active one", () => {
  const html = renderConversationList([
    { id: "a", title: "<b>Ana</b>", updatedAt: 1 },
    { id: "b", title: "Doctor", updatedAt: 2 },
  ], "b");
  assert.match(html, /&lt;b&gt;Ana/);
  assert.match(html, /class="conv active" data-conv-id="b"/);
  assert.match(html, /data-action="conv-menu" data-conv-id="a"/);
});

import { sourceText } from "../js/render.js";

test("voice turn shows the text Claude restored instead of the misheard one", () => {
  const voiced = turn({
    input: { text: "Бинне ад свинит.", mode: "translate", attachment: null, voice: true },
    result: result({ source_lang: "ro", translation: "Добро пожаловать.", back_translation: "", recognized_text: "Bine ați venit." }),
  });
  const html = renderTurn(voiced, { learning: false });
  assert.match(html, /class="tag">RO</);
  assert.match(html, /class="src">Bine ați venit\.</);
  assert.doesNotMatch(html, /Бинне/);
  assert.equal(sourceText(voiced), "Bine ați venit.");
});

test("voice turn without a correction shows what was heard", () => {
  const voiced = turn({ input: { text: "он на улице?", mode: "translate", attachment: null, voice: true } });
  assert.match(renderTurn(voiced, { learning: false }), /class="src">он на улице\?</);
  assert.equal(sourceText(voiced), "он на улице?");
});

test("photo waiting to be sent shows its thumbnail and a remove button", async () => {
  const { pendingAttachmentHtml } = await import("../js/render.js");
  const html = pendingAttachmentHtml({ kind: "image", name: "shot.png", thumb: "data:image/jpeg;base64,AAA" });
  assert.match(html, /<img class="thumb" src="data:image\/jpeg;base64,AAA"/);
  assert.match(html, /data-action="remove-attachment"/);
  assert.match(html, /aria-label="Remove attachment"/);
});

test("PDF waiting to be sent shows its name", async () => {
  const { pendingAttachmentHtml } = await import("../js/render.js");
  const html = pendingAttachmentHtml({ kind: "pdf", name: "bill <1>.pdf" });
  assert.match(html, /bill &lt;1&gt;\.pdf/);
  assert.match(html, /data-action="remove-attachment"/);
});

test("nothing waiting renders nothing", async () => {
  const { pendingAttachmentHtml } = await import("../js/render.js");
  assert.equal(pendingAttachmentHtml(null), "");
});
