// Wires the screen to the modules. The Anthropic SDK is loaded only when a message is sent.
import { stripChatExport } from "./chatExport.js";
import { detectMode, nextOurLang, buildHistory, wrapInput, checkInputLength, capRecognized, markInterrupted } from "./context.js";
import { createBusyGuard, loadWithRetry } from "./guard.js";
import { buildRequest, askClaude, describeError, TranslateError } from "./claude.js";
import { openDb } from "./storage.js";
import { loadSettings, saveSettings } from "./settings.js";
import { renderTurn, renderConversationList, sourceText, pendingAttachmentHtml } from "./render.js";
import { isSendKey } from "./composer.js";
import { createDemoClient } from "./demoClient.js";
import { speak } from "./tts.js";
import { t, setLang, applyStatic } from "./i18n.js";
import { createRecorder, isTooShort } from "./recorder.js";
import { getTranscriber } from "./stt/index.js";
import { initAnalytics, countEvent, eventFor, CONSOLE_LINKS } from "./analytics.js";
import { checkPdf, pickFile, prepareImage, preparePdf } from "./media.js";
import { claudeCost, speechCost, recordSpend, loadSpend, renderSpend } from "./spend.js";
import { isLockAvailable, createLock, unlock, maskKey } from "./lock.js";
import { renderHelp, renderWelcome, needsWelcome } from "./help.js";
import { applyIcons, icon } from "./icons.js";
import { askText, askConfirm, askChoice } from "./dialog.js";

const $ = (id) => document.getElementById(id);

const state = {
  db: null,
  settings: loadSettings(),
  conv: null,
  turns: [],
  learning: true,
  payloads: new Map(), // turn id -> attachment payload (memory only)
  pendingAttachment: null,
};

// ---------- helpers ----------

let toastTimer;
export function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

function newId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const SDK_URL = "https://esm.sh/@anthropic-ai/sdk@1.14.0";
const guard = createBusyGuard();
let sending = false;

async function getClient() {
  if (state.settings.demo) return createDemoClient();
  const { default: Anthropic } = await loadWithRetry((s) => import(s), "@anthropic-ai/sdk", SDK_URL);
  return new Anthropic({ apiKey: state.settings.anthropicKey, dangerouslyAllowBrowser: true, maxRetries: 1 });
}

function asTranslateError(err) {
  if (err instanceof TranslateError) return err;
  if (navigator.onLine === false || err instanceof TypeError) return new TranslateError("network");
  return new TranslateError("unknown", err?.message);
}

// ---------- rendering ----------

function renderHeader() {
  $("title").textContent = state.conv.saved ? state.conv.title : t("newChat");
  // The bookmark stays: filled in a saved chat, where it opens rename / copy / delete.
  $("save-btn").classList.toggle("saved", state.conv.saved);
  $("save-btn").setAttribute("aria-label", t(state.conv.saved ? "ariaChatOptions" : "ariaSaveChat"));
  $("demo-badge").hidden = !state.settings.demo;
  $("learning-btn").setAttribute("aria-pressed", String(state.learning));
}

function renderFeed({ scroll = true } = {}) {
  const feed = $("feed");
  const welcome = needsWelcome(state.settings);
  document.querySelector(".composer").hidden = welcome;
  if (welcome) {
    feed.innerHTML = renderWelcome();
    return;
  }
  feed.innerHTML = state.turns.length
    ? state.turns.map((t) => renderTurn(t, { learning: state.learning })).join("")
    : `<p class="empty">${t("emptyFeed")}</p>`;
  if (scroll) feed.scrollTop = feed.scrollHeight;
}

async function renderDrawer() {
  const convs = await state.db.listConversations();
  $("conv-list").innerHTML = renderConversationList(convs, state.conv.id);
  $("conv-empty").hidden = convs.length > 0;
}

// Learning is on in every chat that opens, new or saved; the toggle turns it off for this chat only.
async function openConversation(conv) {
  state.conv = conv;
  state.learning = true;
  state.turns = markInterrupted(await state.db.listTurns(conv.id), t("err_interrupted"));
  renderHeader();
  renderFeed();
}

// ---------- sending ----------

function trackClaude(usage, model) {
  if (!state.settings.demo) recordSpend("claude", claudeCost(usage, model));
}

function findTurn(id) {
  return state.turns.find((t) => t.id === id);
}

async function runTurn(turn, { mode, payload }) {
  try {
    const client = await getClient();
    const history = buildHistory(state.turns.filter((t) => t.id !== turn.id && t.createdAt < turn.createdAt));
    const params = buildRequest({ model: state.settings.model, history, userText: turn.historyText, attachment: payload });
    const result = await askClaude(client, params, { onUsage: trackClaude });
    turn.result = result;
    turn.error = null;
    if (payload) {
      turn.historyText += `\n<recognized_text>\n${capRecognized(result.recognized_text)}\n</recognized_text>`;
      if (result.kind !== "document") state.payloads.delete(turn.id);
    }
    if (mode === "translate" && !payload) {
      state.conv.ourLang = nextOurLang(state.conv.ourLang, result.source_lang);
      await state.db.updateConversation(state.conv);
    }
    countEvent(eventFor(turn));
    document.dispatchEvent(new CustomEvent("turn-translated", { detail: turn }));
  } catch (err) {
    turn.error = describeError(asTranslateError(err));
    const input = $("input");
    if (!input.value && turn.input.text) input.value = turn.input.text;
  }
  await state.db.saveTurn(turn);
  renderFeed();
}

export async function send(rawText, attachment = null, { voice = false } = {}) {
  const cleaned = stripChatExport(rawText.trim());
  if (!cleaned && !attachment) return;
  if (!checkInputLength(cleaned)) {
    toast(t("err_too_long_input"));
    return;
  }
  if (sending) return;
  if (!state.settings.demo && !state.settings.anthropicKey) {
    toast(t("toastAddKey"));
    openScreen("keys");
    return;
  }
  const { mode, text } = detectMode(cleaned);
  const turn = {
    id: newId(),
    convId: state.conv.id,
    createdAt: Date.now(),
    input: { text: cleaned, mode, voice, attachment: attachment ? { kind: attachment.kind, name: attachment.name, thumb: attachment.thumb ?? null, full: attachment.full ?? null } : null },
    historyText: wrapInput({ mode, ourLang: state.conv.ourLang, learning: state.learning, text, voice }),
    result: null,
    error: null,
    fullTranslation: null,
  };
  const payload = attachment ? { kind: attachment.kind, base64: attachment.base64 } : null;
  if (payload) state.payloads.set(turn.id, payload);
  sending = true;
  try {
    state.turns.push(turn);
    await state.db.saveTurn(turn);
    $("input").value = "";
    if (attachment && attachment === state.pendingAttachment) setPending(null);
  } finally {
    sending = false;
  }
  autoGrow();
  renderFeed();
  await runTurn(turn, { mode, payload });
}

async function retry(turnId) {
  const turn = findTurn(turnId);
  if (!turn) return;
  const payload = turn.input.attachment ? state.payloads.get(turn.id) : null;
  if (turn.input.attachment && !payload) {
    toast(t("toastAttachAgain"));
    return;
  }
  turn.error = null;
  if ($("input").value === turn.input.text) $("input").value = "";
  renderFeed();
  await runTurn(turn, { mode: turn.input.mode, payload });
}

async function fullTranslation(turnId) {
  const turn = findTurn(turnId);
  if (!turn) return;
  try {
    const client = await getClient();
    const history = buildHistory(state.turns.filter((t) => t.createdAt <= turn.createdAt));
    const userText = wrapInput({ mode: "full_translation", ourLang: state.conv.ourLang, learning: false, text: "Translate the whole document." });
    const payload = state.payloads.get(turn.id) ?? null;
    toast(t("toastTranslatingDoc"));
    const result = await askClaude(client, buildRequest({ model: state.settings.model, history, userText, attachment: payload }), { onUsage: trackClaude });
    turn.fullTranslation = result.translation;
    countEvent("full-translation");
    await state.db.saveTurn(turn);
    renderFeed({ scroll: false });
  } catch (err) {
    toast(describeError(asTranslateError(err)));
  }
}

// ---------- screens ----------

export function openScreen(id) {
  if (id === "keys") return openKeys();
  if (id === "help") $("help-body").innerHTML = renderHelp();
  if (id === "settings") fillSettings();
  if (id === "drawer") renderDrawer();
  document.dispatchEvent(new CustomEvent("screen-open", { detail: id }));
  $(id).hidden = false;
}

function closeScreen(el) {
  el.hidden = true;
}

function fillSettings() {
  const s = state.settings;
  $("model-select").value = s.model;
  $("autospeak-check").checked = s.autoSpeak;
  $("demo-check").checked = s.demo;
  $("lang-select").value = s.uiLang;
  $("spend").innerHTML = renderSpend(loadSpend());
}

function updateSettings(patch) {
  state.settings = saveSettings(patch);
  renderHeader();
  renderFeed({ scroll: false });
}

// ---------- API keys screen ----------

let keysShown = false;

function showKeysBody(lockAvailable) {
  const s = state.settings;
  keysShown = false;
  $("anthropic-masked").textContent = maskKey(s.anthropicKey);
  $("openai-masked").textContent = maskKey(s.openaiKey);
  $("keys-show-btn").textContent = t("show");
  $("nolock-note").hidden = lockAvailable;
  $("keys-locked").hidden = true;
  $("keys-body").hidden = false;
}

async function openKeys() {
  $("keys-locked").hidden = true;
  $("keys-body").hidden = true;
  $("keys").hidden = false;
  const available = await isLockAvailable();
  const id = state.settings.lockCredentialId;
  if (id && available && !(await unlock(id))) {
    $("keys-locked").hidden = false;
    return;
  }
  showKeysBody(available);
}

function toggleKeysShown() {
  const s = state.settings;
  keysShown = !keysShown;
  $("anthropic-masked").textContent = keysShown ? (s.anthropicKey || t("notSet")) : maskKey(s.anthropicKey);
  $("openai-masked").textContent = keysShown ? (s.openaiKey || t("notSet")) : maskKey(s.openaiKey);
  $("keys-show-btn").textContent = t(keysShown ? "hide" : "show");
}

async function saveKeys() {
  const patch = {};
  const a = $("anthropic-key").value.trim();
  const o = $("openai-key").value.trim();
  if (a) patch.anthropicKey = a;
  if (o) patch.openaiKey = o;
  if (a) patch.demo = false;
  updateSettings(patch);
  $("anthropic-key").value = "";
  $("openai-key").value = "";
  $("keys").hidden = true;
  if (!state.settings.lockCredentialId && (a || o) && (await isLockAvailable())) {
    try {
      updateSettings({ lockCredentialId: await createLock() });
      toast(t("lockSet"));
    } catch {
      toast(t("lockNotSet"));
    }
    return;
  }
  toast(t("toastKeysSaved"));
}

async function resetKeys() {
  if (!(await askConfirm(t("resetConfirm"), t("resetKeys")))) return;
  updateSettings({ anthropicKey: "", openaiKey: "", lockCredentialId: "" });
  showKeysBody(true);
}

// ---------- events ----------

function autoGrow() {
  const el = $("input");
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  el.style.overflowY = el.scrollHeight > 140 ? "auto" : "hidden";
}

async function onFeedClick(event) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const turn = findTurn(btn.dataset.turnId);
  switch (btn.dataset.action) {
    case "copy":
      if (!turn?.result) return;
      try {
        await navigator.clipboard.writeText(turn.result.translation);
        toast(t("toastCopied"));
      } catch {
        toast(t("toastCopyFailed"));
      }
      break;
    case "retry":
      await guard.run(`retry:${btn.dataset.turnId}`, () => retry(btn.dataset.turnId));
      break;
    case "full":
      await guard.run(`full:${btn.dataset.turnId}`, () => fullTranslation(btn.dataset.turnId));
      break;
    case "welcome-keys":
      openScreen("keys");
      break;
    case "welcome-demo":
      updateSettings({ demo: true });
      break;
    case "welcome-help":
      openScreen("help");
      break;
    case "view-image": {
      const att = turn?.input.attachment;
      if (!att) return;
      $("viewer-img").src = att.full ?? att.thumb;
      $("viewer").hidden = false;
      break;
    }
    default:
      document.dispatchEvent(new CustomEvent("turn-action", { detail: { action: btn.dataset.action, turn } }));
  }
}

async function onConvListClick(event) {
  const menuBtn = event.target.closest("[data-action='conv-menu']");
  const item = event.target.closest("[data-conv-id]");
  if (!item) return;
  const id = item.dataset.convId;
  if (menuBtn) {
    const conv = await state.db.getConversation(id);
    const choice = await askChoice(conv.title, CHAT_ACTIONS());
    if (choice === "rename") {
      if (!(await renameChat(conv))) return;
    } else if (choice === "copy") {
      if (await copyChat(conv)) $("drawer").hidden = true;
      return;
    } else if (choice === "delete") {
      if (!(await deleteChat(conv))) return;
    } else {
      return;
    }
    renderHeader();
    await renderDrawer();
    return;
  }
  await openConversation(await state.db.getConversation(id));
  $("drawer").hidden = true;
}

async function renameChat(conv) {
  const name = await askText(t("promptRename"), conv.title);
  if (!name) return false;
  await state.db.renameConversation(conv.id, name);
  if (state.conv.id === conv.id) state.conv.title = name;
  return true;
}

async function deleteChat(conv) {
  if (!(await askConfirm(t("deleteChat", { name: conv.title }), t("deleteAction")))) return false;
  await state.db.deleteConversation(conv.id);
  if (state.conv.id === conv.id) await openConversation(await state.db.getScratch(Date.now()));
  return true;
}

// The same choices for a saved chat in the chat list (⋮) and behind its bookmark.
const CHAT_ACTIONS = () => [
  { label: t("rename"), value: "rename" },
  { label: t("makeCopy"), value: "copy" },
  { label: t("deleteAction"), value: "delete", kind: "danger" },
];

// The copy opens right away, so the user goes on in it.
async function copyChat(conv) {
  const name = await askText(t("promptCopyName"), t("copyName", { name: conv.title }));
  if (!name) return false;
  await openConversation(await state.db.copyConversation(conv.id, name, Date.now()));
  toast(t("toastChatCopied"));
  return true;
}

// The bookmark in a saved chat.
async function onSavedChatMenu() {
  const conv = state.conv;
  const choice = await askChoice(conv.title, CHAT_ACTIONS());
  if (choice === "rename") {
    if (await renameChat(conv)) renderHeader();
  } else if (choice === "copy") {
    await copyChat(conv);
  } else if (choice === "delete") {
    await deleteChat(conv);
  }
}

function bindEvents() {
  $("send-btn").addEventListener("click", sendComposer);
  $("input").addEventListener("keydown", (event) => {
    if (!isSendKey(event, { touch: isTouchDevice() })) return;
    event.preventDefault();
    sendComposer();
  });
  $("pending").addEventListener("click", (event) => {
    if (event.target.closest('[data-action="remove-attachment"]')) setPending(null);
  });
  $("mic-btn").addEventListener("click", onMicClick);
  $("viewer").addEventListener("click", () => { $("viewer").hidden = true; $("viewer-img").src = ""; });
  $("photo-btn").addEventListener("click", () => $("file-input").click());
  $("file-input").addEventListener("change", onFileChosen);
  $("input").addEventListener("paste", onPaste);
  bindDrop();
  $("input").addEventListener("input", autoGrow);
  $("feed").addEventListener("click", onFeedClick);
  $("menu-btn").addEventListener("click", () => openScreen("drawer"));
  $("settings-btn").addEventListener("click", () => openScreen("settings"));
  $("conv-list").addEventListener("click", onConvListClick);

  $("new-btn").addEventListener("click", async () => {
    await openConversation(await state.db.resetScratch(Date.now()));
  });
  $("drawer-new-btn").addEventListener("click", async () => {
    await openConversation(await state.db.resetScratch(Date.now()));
    $("drawer").hidden = true;
  });
  $("save-btn").addEventListener("click", async () => {
    if (state.conv.saved) return onSavedChatMenu();
    const name = await askText(t("promptSaveAs"), "");
    if (!name) return;
    state.conv = await state.db.saveConversation(state.conv.id, name);
    renderHeader();
    toast(t("toastChatSaved"));
  });
  $("learning-btn").addEventListener("click", () => {
    state.learning = !state.learning;
    renderHeader();
    renderFeed({ scroll: false });
  });

  document.querySelectorAll("[data-close]").forEach((btn) =>
    btn.addEventListener("click", () => closeScreen(btn.closest(".screen, .drawer"))));
  document.querySelectorAll("[data-open]").forEach((btn) =>
    btn.addEventListener("click", () => openScreen(btn.dataset.open)));

  $("model-select").addEventListener("change", (e) => updateSettings({ model: e.target.value }));
  $("autospeak-check").addEventListener("change", (e) => updateSettings({ autoSpeak: e.target.checked }));
  $("demo-check").addEventListener("change", (e) => updateSettings({ demo: e.target.checked }));
  $("lang-select").addEventListener("change", (e) => {
    updateSettings({ uiLang: e.target.value });
    applyLanguage();
  });

  $("keys-save-btn").addEventListener("click", saveKeys);
  $("keys-show-btn").addEventListener("click", toggleKeysShown);
  $("unlock-retry-btn").addEventListener("click", openKeys);
  $("keys-reset-btn").addEventListener("click", resetKeys);
}

// ---------- photos and PDF ----------

async function onFileChosen(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (file) await attachFile(file);
}

// Ctrl+V of a copied photo or screenshot goes the same way as the photo button.
// Plain text pastes as usual.
function onPaste(event) {
  const file = pickFile(event.clipboardData);
  if (!file) return;
  event.preventDefault();
  attachFile(file);
}

// A photo or PDF dragged onto the window. While a screen or dialog is open, drops are ignored.
function bindDrop() {
  const app = $("app");
  const hasFiles = (e) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
  let depth = 0;
  const reset = () => { depth = 0; app.classList.remove("dropping"); };
  window.addEventListener("dragenter", (e) => {
    if (!hasFiles(e)) return;
    depth += 1;
    app.classList.add("dropping");
  });
  window.addEventListener("dragleave", (e) => {
    if (!hasFiles(e)) return;
    depth -= 1;
    if (depth <= 0) reset();
  });
  window.addEventListener("dragover", (e) => {
    if (hasFiles(e)) e.preventDefault();
  });
  window.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    reset();
    if (document.querySelector(".screen:not([hidden]), .drawer:not([hidden]), .overlay:not([hidden]), .viewer:not([hidden])")) return;
    const file = pickFile(e.dataTransfer);
    if (file) attachFile(file);
    else toast(t("err_file_type"));
  });
}

// The text in the field and the photo or PDF waiting above it go together.
function sendComposer() {
  return send($("input").value, state.pendingAttachment);
}

// A phone or tablet without a mouse: there Enter makes a new line.
function isTouchDevice() {
  return globalThis.matchMedia?.("(hover: none) and (pointer: coarse)").matches ?? false;
}

function setPending(attachment) {
  state.pendingAttachment = attachment;
  const box = $("pending");
  box.innerHTML = pendingAttachmentHtml(attachment);
  box.hidden = !attachment;
}

// A chosen, pasted or dropped photo or PDF waits above the message field until it is sent,
// so a question or a comment can be added to it.
async function attachFile(file) {
  try {
    if (file.type === "application/pdf") {
      const problem = checkPdf(file.size);
      if (problem) {
        toast(problem);
        return;
      }
      const pdf = await preparePdf(file);
      setPending({ kind: "pdf", name: pdf.name, base64: pdf.base64 });
    } else if (file.type.startsWith("image/")) {
      const image = await prepareImage(file);
      setPending({ kind: "image", name: file.name, base64: image.base64, thumb: image.thumb, full: `data:image/jpeg;base64,${image.base64}` });
    } else {
      toast(t("err_file_type"));
    }
  } catch {
    toast(t("err_photo_failed"));
  }
}

// ---------- microphone ----------

const recorder = createRecorder();

async function onMicClick() {
  const mic = $("mic-btn");
  if (recorder.recording) {
    mic.classList.remove("recording");
    mic.innerHTML = icon("mic");
    const { blob, ms } = await recorder.stop();
    if (isTooShort(ms)) {
      toast(t("err_too_short"));
      return;
    }
    toast(t("recognizing"));
    try {
      const text = await getTranscriber(state.settings)(blob);
      recordSpend("speech", speechCost(ms));
      if (!text) {
        toast(t("err_nothing_heard"));
        return;
      }
      countEvent("voice");
      await send(text, state.pendingAttachment, { voice: true });
    } catch (err) {
      toast(err.message);
    }
    return;
  }
  if (!state.settings.openaiKey) {
    toast(t("err_no_openai_key"));
    openScreen("keys");
    return;
  }
  try {
    await recorder.start();
    mic.classList.add("recording");
    mic.innerHTML = icon("stop");
    toast(t("recording"));
  } catch {
    toast(t("err_mic_denied"));
  }
}

// ---------- speech ----------

function romanianOf(turn, action) {
  const r = turn?.result;
  if (!r) return "";
  if (action === "speak-source") return sourceText(turn);
  return r.source_lang === "ro" ? "" : r.translation;
}

function say(text) {
  if (text && !speak(text)) toast(t("toastNoVoice"));
}

document.addEventListener("turn-action", (e) => {
  const { action, turn } = e.detail;
  if (action === "speak" || action === "speak-source") say(romanianOf(turn, action));
});

document.addEventListener("turn-translated", (e) => {
  const turn = e.detail;
  if (state.settings.autoSpeak && turn.result?.kind === "translation" && !turn.input.attachment) {
    say(romanianOf(turn, "speak"));
  }
});

// ---------- start ----------

export const app = { state, send, openScreen, toast, renderFeed, renderHeader, findTurn, updateSettings };

function applyLanguage() {
  setLang(state.settings.uiLang);
  applyStatic(document);
  if (state.conv) {
    renderHeader();
    renderFeed({ scroll: false });
  }
  document.dispatchEvent(new CustomEvent("language-changed"));
}

async function start() {
  applyIcons(document);
  applyLanguage();
  $("anthropic-console-link").href = CONSOLE_LINKS.anthropic;
  $("openai-console-link").href = CONSOLE_LINKS.openai;
  initAnalytics();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  state.db = await openDb();
  bindEvents();
  await openConversation(await state.db.getScratch(Date.now()));
  document.dispatchEvent(new CustomEvent("app-ready"));
}

start();
