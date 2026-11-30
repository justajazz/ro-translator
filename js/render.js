// HTML for chat turns and the conversation list. Every piece of text goes through escapeHtml.
import { t } from "./i18n.js";
import { icon } from "./icons.js";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const e = escapeHtml;
const TAGS = { ro: "RO", ru: "RU", uk: "UA", other: "RU" };

const button = (action, id, label, icon) =>
  `<button class="icon-btn" data-action="${action}" data-turn-id="${e(id)}" aria-label="${e(label)}">${icon}</button>`;
const COPY_ICON = icon("copy");
const SPEAK_ICON = icon("volume");

function attachmentHtml(att, id) {
  if (!att) return "";
  if (att.kind === "image" && att.thumb) {
    return `<button class="thumb-btn" data-action="view-image" data-turn-id="${e(id)}" aria-label="${e(t("ariaOpenPhoto"))}"><img class="thumb" src="${e(att.thumb)}" alt="${e(att.name || t("photo"))}"></button>`;
  }
  return `<div class="file">${icon("file")} ${e(att.name || t("document"))}</div>`;
}

// A photo or PDF chosen, pasted or dropped, waiting above the message field until it is sent.
export function pendingAttachmentHtml(att) {
  if (!att) return "";
  const preview = att.kind === "image" && att.thumb
    ? `<img class="thumb" src="${e(att.thumb)}" alt="${e(att.name || t("photo"))}">`
    : `<div class="file">${icon("file")} ${e(att.name || t("document"))}</div>`;
  return `<div class="pending-att">${preview}<button class="icon-btn pending-remove" data-action="remove-attachment" aria-label="${e(t("ariaRemoveAttachment"))}">${icon("close")}</button></div>`;
}

function wordsHtml(words, learning) {
  if (!learning || !words?.length) return "";
  const items = words.map((w) => `<li>${e(w.word)} — ${e(w.meaning)}</li>`).join("");
  return `<ul class="words">${items}</ul>`;
}

// For voice input Claude may restore what was misheard (Romanian written in Cyrillic by sound).
export function sourceText(turn) {
  return (turn.input.voice && turn.result?.recognized_text) || turn.input.text;
}

function sourceLine(turn, { tag, transcription, speak }) {
  const src = sourceText(turn);
  const text = src ? `<span class="src">${e(src)}</span>` : "";
  const tc = transcription ? ` <span class="tc">[${e(transcription)}]</span>` : "";
  const sp = speak ? ` ${button("speak-source", turn.id, t("ariaSpeak"), SPEAK_ICON)}` : "";
  return `<div class="tag">${tag}</div>${attachmentHtml(turn.input.attachment, turn.id)}<div class="line">${text}${tc}${sp}</div>`;
}

function bodyHtml(turn, learning) {
  const r = turn.result;
  const id = turn.id;
  const att = turn.input.attachment;
  const showTc = learning && r.transcription;

  if (r.kind === "answer") {
    return sourceLine(turn, { tag: TAGS[r.source_lang] ?? "RU" }) +
      `<div class="claude"><div class="tag">Claude</div><div class="claude-text">${e(r.translation)}</div></div>`;
  }

  if (r.kind === "document") {
    const full = turn.fullTranslation
      ? `<div class="plain">${e(turn.fullTranslation)}</div>`
      : `<button class="text-btn" data-action="full" data-turn-id="${e(id)}">${e(t("fullTranslation"))}</button>`;
    return sourceLine(turn, { tag: TAGS[r.source_lang] ?? "RO" }) +
      `<div class="doc"><div class="doc-summary">${e(r.summary)}</div>${full}</div>`;
  }

  // Their Romanian: the translation into our language gets a purple block; the speaker stays on the original.
  if (r.source_lang === "ro") {
    const block =
      `<div class="tr tr-ro"><div class="tr-text">${e(r.translation)}</div>` +
      `<div class="tr-actions">${button("copy", id, t("ariaCopy"), COPY_ICON)}</div></div>`;
    return sourceLine(turn, { tag: "RO", transcription: showTc && !att ? r.transcription : "", speak: !att && turn.input.text }) +
      block + wordsHtml(r.words, learning);
  }

  const block =
    `<div class="tr"><div class="tr-text">${e(r.translation)}</div>` +
    (showTc ? `<div class="tr-tc">[${e(r.transcription)}]</div>` : "") +
    `<div class="tr-actions">${button("copy", id, t("ariaCopy"), COPY_ICON)}${button("speak", id, t("ariaSpeak"), SPEAK_ICON)}</div></div>`;
  const back = r.back_translation ? `<div class="back">${e(r.back_translation)}</div>` : "";
  return sourceLine(turn, { tag: TAGS[r.source_lang] ?? "RU" }) + block + back + wordsHtml(r.words, learning);
}

export function renderTurn(turn, { learning }) {
  let body;
  if (turn.result) {
    body = bodyHtml(turn, learning);
  } else {
    body = `${attachmentHtml(turn.input.attachment, turn.id)}<div class="line"><span class="src">${e(turn.input.text)}</span></div>`;
    body += turn.error
      ? `<div class="err"><span>${e(turn.error)}</span><button class="text-btn" data-action="retry" data-turn-id="${e(turn.id)}">${e(t("retry"))}</button></div>`
      : `<div class="pending">${e(t("translating"))}</div>`;
  }
  return `<article class="turn" data-turn-id="${e(turn.id)}">${body}</article>`;
}

export function renderConversationList(convs, activeId) {
  return convs.map((c) =>
    `<li class="conv${c.id === activeId ? " active" : ""}" data-conv-id="${e(c.id)}">` +
    `<span class="conv-title">${e(c.title)}</span>` +
    `<button class="icon-btn" data-action="conv-menu" data-conv-id="${e(c.id)}" aria-label="${e(t("ariaChatOptions"))}">${icon("dots")}</button>` +
    `</li>`).join("");
}
