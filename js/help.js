// Help and first-launch screens, in the interface language.
import { getLang } from "./i18n.js";
import { escapeHtml } from "./render.js";
import { icon, ICONS } from "./icons.js";

// Escapes text, then turns {name} tokens into inline icons.
const e = (text) => escapeHtml(text).replace(/\{(\w+)\}/g, (m, name) => (ICONS[name] ? `<span class="inline-ic">${icon(name)}</span>` : m));

const HELP = {
  en: [
    { title: "Translate", text: "Type or tap {mic} and speak. The language is detected for you: Russian or Ukrainian becomes a ready Romanian message, Romanian is translated back.", example: "он на улице? → E afară, jos?" },
    { title: "Ask Claude", text: "Start with ? to ask about the conversation instead of translating.", example: "? что он имеет в виду" },
    { title: "Paste a chat", text: "Paste messages copied from WhatsApp: times and names are removed, each line is translated.", example: "[21:14, 27/11/2026] Ana: A ajuns" },
    { title: "Photo or PDF", text: "Tap {camera} to take a photo, pick a screenshot or a PDF. Short texts are translated in full; long documents get a summary first, then Full translation.", example: "A sign, a package, a letter" },
    { title: "Learning Aa", text: "Shows how to read the Romanian in Cyrillic with the stress mark, and explains up to two words.", example: "E afară, jos? [е афарэ́, жос]" },
    { title: "Save a chat", text: "Every launch starts a new chat. Tap {bookmark} to keep a chat under a name and come back to it from {menu}.", example: "Ana, Doctor" },
    { title: "Speak and copy", text: "{volume} reads the Romanian aloud, {copy} copies it for WhatsApp.", example: "" },
    { title: "Usage counter", text: "The app counts how often it is opened and used (no texts, no keys) to see if it is useful.", example: "" },
  ],
  uk: [
    { title: "Переклад", text: "Пишіть або натисніть {mic} і говоріть. Мову визначено автоматично: російська чи українська стає готовим румунським повідомленням, румунська перекладається назад.", example: "ти на вулиці? → Ești afară?" },
    { title: "Питання до Claude", text: "Почніть із ?, щоб запитати про розмову замість перекладу.", example: "? що він має на увазі" },
    { title: "Вставити чат", text: "Вставте повідомлення, скопійовані з WhatsApp: час та імена прибираються, кожен рядок перекладається.", example: "[21:14, 27/11/2026] Ana: A ajuns" },
    { title: "Фото або PDF", text: "Натисніть {camera}, щоб сфотографувати, вибрати знімок екрана або PDF. Короткий текст перекладається повністю; для довгого документа спершу короткий зміст, потім «Повний переклад».", example: "Вивіска, упаковка, лист" },
    { title: "Навчання Aa", text: "Показує, як читати румунською кирилицею з наголосом, і пояснює до двох слів.", example: "E afară, jos? [е афарэ́, жос]" },
    { title: "Зберегти чат", text: "Кожен запуск починає новий чат. Натисніть {bookmark}, щоб зберегти чат під назвою та повернутися до нього через {menu}.", example: "Ana, Лікар" },
    { title: "Озвучити й копіювати", text: "{volume} читає румунський текст уголос, {copy} копіює його для WhatsApp.", example: "" },
    { title: "Лічильник використання", text: "Застосунок рахує, як часто його відкривають і використовують (без текстів і ключів), щоб зрозуміти, чи він корисний.", example: "" },
  ],
};

const WELCOME = {
  en: { tagline: "Russian, Ukrainian and Romanian. Type, speak or take a photo.", keys: "Add API keys", demo: "Try demo", how: "How it works" },
  uk: { tagline: "Російська, українська та румунська. Пишіть, говоріть або фотографуйте.", keys: "Додати API-ключі", demo: "Спробувати демо", how: "Як це працює" },
};

export function helpSections() {
  return HELP[getLang()] ?? HELP.en;
}

const REPO = "https://github.com/justajazz/ro-translator";
const LINKS = {
  en: { title: "Source code and instructions", repo: "Repository on GitHub", manual: "Manual (Ukrainian)", file: "MANUAL.uk.md", ru: "Инструкция на русском" },
  uk: { title: "Код та інструкції", repo: "Репозиторій на GitHub", manual: "Інструкція українською", file: "MANUAL.uk.md", ru: "Инструкция на русском" },
};

export function renderHelp() {
  const l = LINKS[getLang()] ?? LINKS.en;
  const link = (href, label) => `<p><a href="${href}" target="_blank" rel="noopener">${e(label)}</a></p>`;
  const sections = helpSections().map((s) =>
    `<h3>${e(s.title)}</h3><p>${e(s.text)}</p>${s.example ? `<p class="example">${e(s.example)}</p>` : ""}`).join("");
  return sections + `<h3>${e(l.title)}</h3>` + link(REPO, l.repo) +
    link(`${REPO}/blob/main/${l.file}`, l.manual) + link(`${REPO}/blob/main/MANUAL.ru.md`, l.ru);
}

export function needsWelcome(settings) {
  return !settings.anthropicKey && !settings.demo;
}

export function renderWelcome() {
  const w = WELCOME[getLang()] ?? WELCOME.en;
  return `<div class="welcome">
    <div class="app-icon">RO</div>
    <div style="font-size:20px;font-weight:600">RoTranslator</div>
    <p class="note" style="font-size:15px">${e(w.tagline)}</p>
    <button class="primary-btn" data-action="welcome-keys">${e(w.keys)}</button>
    <button class="secondary-btn" data-action="welcome-demo">${e(w.demo)}</button>
    <button class="text-btn" style="align-self:center" data-action="welcome-help">${e(w.how)}</button>
  </div>`;
}
