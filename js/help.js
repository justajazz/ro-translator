// Help and first-launch screens, in the interface language.
import { getLang } from "./i18n.js";
import { escapeHtml } from "./render.js";
import { icon, ICONS } from "./icons.js";

// Escapes text, then turns {name} tokens into inline icons.
const e = (text) => escapeHtml(text).replace(/\{(\w+)\}/g, (m, name) => (ICONS[name] ? `<span class="inline-ic">${icon(name)}</span>` : m));

const HELP = {
  en: [
    { title: "Translate", text: "Type or tap {mic} and speak. The language is detected for you: Russian or Ukrainian becomes a ready Romanian message, Romanian is translated back. On a computer Enter sends, Shift+Enter starts a new line.", example: "он на улице? → E afară, jos?" },
    { title: "Ask Claude", text: "Start with ? to ask about the conversation instead of translating.", example: "? что он имеет в виду" },
    { title: "Paste a chat", text: "Paste messages copied from WhatsApp: times and names are removed, each line is translated.", example: "[21:14, 27/11/2026] Ana: A ajuns" },
    { title: "Photo or PDF", text: "Tap {camera} to take a photo, pick a screenshot or a PDF. Short texts are translated in full; long documents get a summary first, then Full translation. On a computer you can also paste a copied picture with Ctrl+V or drag a file into the window. The photo waits above the field: add a question if you like, then send.", example: "A sign, a package, a letter" },
    { title: "Learning Aa", text: "Shows how to read the Romanian in Cyrillic with the stress mark, and explains up to two words.", example: "E afară, jos? [е афарэ́, жос]" },
    { title: "Save a chat", text: "Every launch starts a new chat. Tap {bookmark} to keep a chat under a name and come back to it from {menu}. In a saved chat the bookmark is green: tap it to rename, copy or delete the chat.", example: "Ana, Doctor" },
    { title: "Speak and copy", text: "{volume} reads the Romanian aloud, {copy} copies it for WhatsApp.", example: "" },
    { title: "Usage counter", text: "The app counts how often it is opened and used (no texts, no keys) to see if it is useful.", example: "" },
  ],
  uk: [
    { title: "Переклад", text: "Пишіть або натисніть {mic} і говоріть. Мову визначено автоматично: російська чи українська стає готовим румунським повідомленням, румунська перекладається назад. На комп’ютері Enter надсилає, Shift+Enter — новий рядок.", example: "ти на вулиці? → Ești afară?" },
    { title: "Питання до Claude", text: "Почніть із ?, щоб запитати про розмову замість перекладу.", example: "? що він має на увазі" },
    { title: "Вставити чат", text: "Вставте повідомлення, скопійовані з WhatsApp: час та імена прибираються, кожен рядок перекладається.", example: "[21:14, 27/11/2026] Ana: A ajuns" },
    { title: "Фото або PDF", text: "Натисніть {camera}, щоб сфотографувати, вибрати знімок екрана або PDF. Короткий текст перекладається повністю; для довгого документа спершу короткий зміст, потім «Повний переклад». На комп’ютері картинку можна вставити з буфера (Ctrl+V) або перетягнути файл у вікно. Фото чекає над полем: за бажанням допишіть питання й надішліть.", example: "Вивіска, упаковка, лист" },
    { title: "Навчання Aa", text: "Показує, як читати румунською кирилицею з наголосом, і пояснює до двох слів.", example: "E afară, jos? [е афарэ́, жос]" },
    { title: "Зберегти чат", text: "Кожен запуск починає новий чат. Натисніть {bookmark}, щоб зберегти чат під назвою та повернутися до нього через {menu}. У збереженому чаті закладка зелена: натисніть її, щоб перейменувати, скопіювати чи видалити чат.", example: "Ana, Лікар" },
    { title: "Озвучити й копіювати", text: "{volume} читає румунський текст уголос, {copy} копіює його для WhatsApp.", example: "" },
    { title: "Лічильник використання", text: "Застосунок рахує, як часто його відкривають і використовують (без текстів і ключів), щоб зрозуміти, чи він корисний.", example: "" },
  ],
  ro: [
    { title: "Traducere", text: "Scrieți sau atingeți {mic} și vorbiți. Limba este detectată automat: rusa sau ucraineana devine un mesaj gata în română, iar româna se traduce înapoi. Pe calculator Enter trimite, Shift+Enter începe un rând nou.", example: "он на улице? → E afară, jos?" },
    { title: "Întrebare pentru Claude", text: "Începeți cu ? ca să întrebați ceva despre conversație în loc să traduceți.", example: "? что он имеет в виду" },
    { title: "Lipiți un chat", text: "Lipiți mesaje copiate din WhatsApp: ora și numele se elimină, fiecare rând se traduce.", example: "[21:14, 27/11/2026] Ana: A ajuns" },
    { title: "Fotografie sau PDF", text: "Atingeți {camera} ca să faceți o fotografie, să alegeți o captură de ecran sau un PDF. Textele scurte se traduc integral; la documentele lungi apare mai întâi un rezumat, apoi Traducere completă. Pe calculator puteți și lipi o imagine copiată cu Ctrl+V sau trage un fișier în fereastră. Fotografia așteaptă deasupra câmpului: adăugați o întrebare dacă doriți, apoi trimiteți.", example: "Un panou, un ambalaj, o scrisoare" },
    { title: "Învățare Aa", text: "Arată cum se citește textul românesc cu litere chirilice și accent și explică până la două cuvinte.", example: "E afară, jos? [е афарэ́, жос]" },
    { title: "Salvați un chat", text: "Fiecare pornire începe un chat nou. Atingeți {bookmark} ca să păstrați un chat sub un nume și reveniți la el din {menu}. Într-un chat salvat semnul de carte este verde: atingeți-l ca să redenumiți, să copiați sau să ștergeți chatul.", example: "Ana, Medic" },
    { title: "Citire și copiere", text: "{volume} citește româna cu voce tare, {copy} o copiază pentru WhatsApp.", example: "" },
    { title: "Contor de utilizare", text: "Aplicația numără cât de des este deschisă și folosită (fără texte și fără chei), ca să se vadă dacă este utilă.", example: "" },
  ],
};

const WELCOME = {
  en: { tagline: "Russian, Ukrainian and Romanian. Type, speak or take a photo.", keys: "Add API keys", demo: "Try demo", how: "How it works" },
  uk: { tagline: "Російська, українська та румунська. Пишіть, говоріть або фотографуйте.", keys: "Додати API-ключі", demo: "Спробувати демо", how: "Як це працює" },
  ro: { tagline: "Rusă, ucraineană și română. Scrieți, vorbiți sau faceți o fotografie.", keys: "Adaugă cheile API", demo: "Încearcă demo", how: "Cum funcționează" },
};

export function helpSections() {
  return HELP[getLang()] ?? HELP.en;
}

const REPO = "https://github.com/justajazz/ro-translator";
const LINKS = {
  en: { title: "Source code and instructions", repo: "Repository on GitHub" },
  uk: { title: "Код та інструкції", repo: "Репозиторій на GitHub" },
  ro: { title: "Cod sursă și instrucțiuni", repo: "Depozitul pe GitHub" },
};
// Each manual is named in its own language; the one in the interface language comes first.
const MANUALS = [
  { lang: "uk", label: "Інструкція українською" },
  { lang: "ru", label: "Инструкция на русском" },
  { lang: "en", label: "Manual in English" },
  { lang: "ro", label: "Manual în română" },
];

export function renderHelp() {
  const lang = getLang();
  const l = LINKS[lang] ?? LINKS.en;
  const link = (href, label) => `<p><a href="${href}" target="_blank" rel="noopener">${e(label)}</a></p>`;
  const sections = helpSections().map((s) =>
    `<h3>${e(s.title)}</h3><p>${e(s.text)}</p>${s.example ? `<p class="example">${e(s.example)}</p>` : ""}`).join("");
  const manuals = [...MANUALS].sort((a, b) => (b.lang === lang) - (a.lang === lang))
    .map((m) => link(`${REPO}/blob/main/MANUAL.${m.lang}.md`, m.label)).join("");
  return sections + `<h3>${e(l.title)}</h3>` + link(REPO, l.repo) + manuals;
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
