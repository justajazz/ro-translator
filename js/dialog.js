// In-app dialogs instead of the browser's prompt/confirm (those show the site address as a title).
import { escapeHtml as e } from "./render.js";
import { t } from "./i18n.js";

export function renderDialog({ title, value = null, buttons }) {
  const input = value === null ? "" : `<input class="sheet-input" type="text" autocomplete="off" value="${e(value)}">`;
  const btns = buttons.map((b) =>
    `<button class="sheet-btn${b.kind ? ` ${b.kind}` : ""}" data-value="${e(b.value)}">${e(b.label)}</button>`).join("");
  return `<div class="sheet" role="dialog" aria-modal="true"><p class="sheet-title">${e(title)}</p>${input}<div class="sheet-buttons">${btns}</div></div>`;
}

function openDialog(opts) {
  const overlay = document.getElementById("dialog");
  overlay.innerHTML = renderDialog(opts);
  overlay.hidden = false;
  const input = overlay.querySelector(".sheet-input");
  if (input) {
    input.focus();
    input.select();
  }
  return new Promise((resolve) => {
    const finish = (value) => {
      overlay.hidden = true;
      overlay.innerHTML = "";
      overlay.onclick = null;
      resolve({ value, text: input ? input.value.trim() : "" });
    };
    overlay.onclick = (event) => {
      if (event.target === overlay) return finish("cancel");
      const btn = event.target.closest("[data-value]");
      if (btn) finish(btn.dataset.value);
    };
    if (input) {
      input.onkeydown = (event) => { if (event.key === "Enter") finish("ok"); };
    }
  });
}

const cancel = () => ({ label: t("cancel"), value: "cancel" });

export async function askText(title, value = "") {
  const { value: choice, text } = await openDialog({ title, value, buttons: [cancel(), { label: t("ok"), value: "ok", kind: "primary" }] });
  return choice === "ok" && text ? text : null;
}

export async function askConfirm(title, okLabel, kind = "danger") {
  const { value } = await openDialog({ title, value: null, buttons: [cancel(), { label: okLabel, value: "ok", kind }] });
  return value === "ok";
}

export async function askChoice(title, options) {
  const { value } = await openDialog({ title, value: null, buttons: [...options, cancel()] });
  return value === "cancel" ? null : value;
}
