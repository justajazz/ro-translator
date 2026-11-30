# RoTranslator — manual

[Українська версія](MANUAL.uk.md) · [Русская версия](MANUAL.ru.md) · [Română](MANUAL.ro.md)

RoTranslator translates from Russian or Ukrainian into Romanian and back. Claude (Anthropic) does the
translation, OpenAI recognizes speech. Every user works with **their own keys** and pays only for their
own use — a phrase costs a fraction of a cent.

## 1. Installing

Address: **https://justajazz.github.io/ro-translator/**

- **Android (Chrome):** open the address → menu ⋮ → **Add to Home screen** (or **Install app**).
- **Android, link opened from a messenger** (a cross at the top, "Running in Chrome" in the menu): menu ⋮ →
  **Install and create shortcut** → **Install**. If there is no such item — **Open in Chrome browser**, then
  as above.
- **iPhone (Safari):** open the address → **Share** button → **Add to Home Screen**.

From then on, open the app from its icon on the home screen. On iPhone, enter the keys **in the installed
app** — it keeps its data separately from Safari.

Without keys you can try demo mode: the **Try demo** button (the translation is not real).

<p align="center"><img src="docs/screenshots/en/welcome.png" width="270" alt="First launch"><br><sub>First launch</sub></p>


The app opens in Ukrainian. To switch to English: ⚙ → **Мова інтерфейсу** (Interface language) →
**English**. Romanian is available there too.

## 2. Keys

You need two keys. You can sign in to both consoles with a Google account.

**Anthropic (translation)**
1. Open https://platform.claude.com and sign in.
2. **Dashboard → Add funds** — add a few dollars.
3. **Keys → Create key**, name it `RoTranslator`, copy the key (it starts with `sk-ant-`).

**OpenAI (microphone)**
1. Open https://platform.openai.com and sign in.
2. **Settings → Billing** — add a few dollars.
3. **API keys → Create new secret key**, name it `RoTranslator`, copy the key (`sk-…`).

The services' own step-by-step guides: [Anthropic](https://platform.claude.com/docs/en/get-api-key) · [OpenAI](https://help.openai.com/en/articles/4936850-where-do-i-find-my-openai-api-key).

**Spending limit.** Set a monthly limit in both consoles (for example, $10 and $5), so that unexpected
costs are impossible.

**Entering them in the app:** ⚙ → **API keys** → paste the keys → **Save keys**. The arrow buttons next to
the fields open the right console. On the first save the app turns on a lock: from then on the keys
screen opens only with Face ID, a fingerprint or the phone PIN.

<p align="center"><img src="docs/screenshots/en/keys.png" width="270" alt="API keys screen"><br><sub>API keys screen</sub></p>


**Lost your phone?** Delete the `RoTranslator` keys in both consoles — they stop working at once.

## 3. Using the app

- **Translation.** Type, or tap the microphone and speak. The language is detected automatically: a
  Russian or Ukrainian phrase becomes Romanian (in the green block), Romanian is translated into your
  language (in the purple block). Under the Romanian translation, in grey, is the back-translation, so you can check the meaning. On a computer **Enter** sends the message and **Shift+Enter** starts a new
  line; on a phone the send button sends.
- **Speak and copy.** The speaker button reads the Romanian text aloud — handy in a shop or at the
  doctor's. The copy button lets you paste the translation into WhatsApp.

<p align="center"><img src="docs/screenshots/en/chat.png" width="270" alt="Translation both ways, learning on"><br><sub>Translation both ways, learning on</sub></p>

- **WhatsApp chats.** Copy several messages and paste them: times and names are removed, each line is
  translated.

<p align="center"><img src="docs/screenshots/en/whatsapp.png" width="270" alt="Pasted WhatsApp messages and a reply"><br><sub>Pasted WhatsApp messages and a reply</sub></p>

- **Questions to Claude.** Start the message with `?`: "? what does he mean", "? how do I say it more
  politely". Claude's answer is marked separately, so it can't be mistaken for a translation.

<p align="center"><img src="docs/screenshots/en/chat-question.png" width="270" alt="A question to Claude"><br><sub>A question to Claude</sub></p>

- **Photos and PDF.** The camera button: take a photo, choose a screenshot or a PDF (up to 10 MB). Short
  text (a sign, a package) is translated in full; for a long document you first get a summary — what it
  is, what is required from you, deadlines and amounts — and the full translation with the
  **Full translation** button. On a computer you can also paste a copied picture or screenshot into the
  message field with Ctrl+V, or drag a photo or PDF into the window. The photo first waits above the
  message field: add a question or a comment if you like, then send; the cross removes it.

<p align="center"><img src="docs/screenshots/en/photo-pdf.png" width="270" alt="A sign photo and a PDF bill"><br><sub>A sign photo and a PDF bill</sub></p>

- **Learning.** The **Aa learning** switch shows how to read the Romanian in Cyrillic letters with the
  stress mark, and explains up to two words. It is on in every chat, new or saved; tap it to turn it off
  for the current chat only.

<p align="center"><img src="docs/screenshots/en/chat-learning-off.png" width="270" alt="The same chat with learning off"><br><sub>The same chat with learning off</sub></p>

- **Chats.** Every launch starts a new chat (if more than 30 minutes have passed). To keep a
  conversation, tap the bookmark at the top and give it a name ("Doctor", "Ana"). Saved chats are in the
  ☰ menu, where you can rename, copy or delete them. In a saved chat the bookmark is green: tap it to rename
  the chat, make a copy or delete it.

<p align="center"><img src="docs/screenshots/en/save-chat.png" width="220" alt="Saving a chat"> <img src="docs/screenshots/en/chats.png" width="220" alt="Saved chats"> <img src="docs/screenshots/en/chat-menu.png" width="220" alt="Menu of a saved chat"><br><sub>Saving a chat · Saved chats · Menu of a saved chat</sub></p>

- **Settings** (⚙): model (Sonnet — default, Haiku — faster and cheaper, Opus — most careful), speak
  translation automatically, interface language (English / Українська / Română). It also shows **approximate spending** for this
  month and last month, counted on the phone from Claude's token counts and the length of voice
  recordings. The remaining balance can't be read through the API — it and the exact amounts are only in
  the consoles.

<p align="center"><img src="docs/screenshots/en/settings.png" width="270" alt="Settings and spending"><br><sub>Settings and spending</sub></p>


## 4. Offline

The app opens and shows the history without internet, but it can't translate. An unsent message stays
in the field — send it when the connection is back (the **Retry** button).

## 5. Privacy

- Texts, photos and recordings go only to Anthropic (translation) and OpenAI (speech recognition).
- Chats and keys are stored only on your phone (details in section 6).
- The GoatCounter counter records only that the app was opened and used — no texts, no keys.

## 6. Where the keys are stored

**In short: the keys are stored only on your phone. They never reach GitHub, and other visitors of the
page can't see them.**

- **What is on GitHub.** Only the app files: code, icons, manuals. The phone downloads them from there
  once, like a program from a shelf. Nothing is sent back to GitHub — GitHub Pages can't receive or store
  visitors' data at all.
- **Where exactly the key is.** In the browser storage on your phone (`localStorage`). This is the local
  storage of one device and one browser; on iPhone the installed app has its own storage, separate from
  Safari.
- **Other visitors.** A person opening the same address gets their own empty storage on their own device.
  Your key isn't there and has no way to get there — that's why everyone enters their own keys.
- **Open source.** The app code is public, but it contains no key — only a field where the user pastes
  one.
- **Where the key goes while you work.** Only in requests to `api.anthropic.com` (translation) and
  `api.openai.com` (microphone), over an encrypted connection (HTTPS). Nowhere else.

**When the key could, in theory, be seen:**
1. Someone holds your **unlocked phone**. To keep them from seeing the keys, the keys screen opens only
   after Face ID, a fingerprint or the phone PIN. Such a person could still translate (at your expense),
   but could not see or copy the key.
2. **Another page at the same address** `justajazz.github.io`: browser storage is shared by all pages of
   that address. Only the app author's sites are hosted there.
3. **Third-party scripts inside the app**: the Anthropic library (from esm.sh) and the GoatCounter counter.
   This is common practice, but you have to trust them.

**How to stay safe:** set a monthly spending limit on the keys — then even in the worst case the damage is
limited. Lost your phone or in doubt — delete the `RoTranslator` key in the console with one click and
create a new one.

## 7. If something goes wrong

| Message | What to do |
|---|---|
| Your Anthropic key was rejected | Check the Anthropic key in ⚙ → API keys |
| Your Anthropic balance is empty | Add funds in the Anthropic Console |
| Couldn't reach OpenAI / Your OpenAI key was rejected | Check the OpenAI key and balance |
| No connection | No internet — tap "Retry" later |
| No Romanian voice on this device | Add a Romanian voice in the phone's text-to-speech settings |
