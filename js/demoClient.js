// A fake Claude client for trying the app without an API key. Answers are canned and marked "Demo".

const ROMANIAN_HINT = /[ăâîșțşţ]|\b(si|și|este|nu|da|bun[ăa]?|am|ajuns|unde|cât|mulțumesc|vă|te)\b/i;

function lastUserText(messages) {
  const content = messages.at(-1)?.content;
  const blocks = Array.isArray(content) ? content : [{ type: "text", text: String(content ?? "") }];
  return blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n");
}

function field(text, name) {
  return text.match(new RegExp(`${name}: (\\S+)`))?.[1] ?? "";
}

function demoResult(userText, hasAttachment) {
  const input = userText.match(/<input>\n([\s\S]*)\n<\/input>/)?.[1] ?? "";
  const mode = field(userText, "mode");
  const learning = field(userText, "learning") === "on";
  const base = {
    kind: "translation", source_lang: "ru", translation: "", back_translation: "", transcription: "",
    words: [], summary: "", recognized_text: "",
  };
  if (mode === "question") {
    return { ...base, kind: "answer", translation: "Demo: this is where Claude answers your question." };
  }
  if (mode === "full_translation") {
    return { ...base, source_lang: "ro", translation: "Demo: full translation of the document." };
  }
  if (hasAttachment) {
    return { ...base, kind: "document", source_lang: "ro", summary: "Demo: a short summary of the document.", recognized_text: "Demo text" };
  }
  if (ROMANIAN_HINT.test(input)) {
    return {
      ...base, source_lang: "ro", translation: `Demo: перевод фразы «${input}»`,
      transcription: learning ? "дэ́мо" : "",
    };
  }
  return {
    ...base, translation: "Demo: traducere în română", back_translation: "Demo: обратный перевод",
    transcription: learning ? "дэ́мо: традуче́ре ын ромы́нэ" : "",
    words: learning ? [{ word: "traducere", meaning: "перевод" }] : [],
  };
}

export function createDemoClient({ delayMs = 600 } = {}) {
  return {
    beta: {
      messages: {
        async create(params) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          const last = params.messages.at(-1)?.content;
          const hasAttachment = Array.isArray(last) && last.some((b) => b.type !== "text");
          const result = demoResult(lastUserText(params.messages), hasAttachment);
          return {
            id: "demo", type: "message", role: "assistant", model: params.model,
            content: [{ type: "text", text: JSON.stringify(result) }],
            stop_reason: "end_turn", usage: { input_tokens: 0, output_tokens: 0 },
          };
        },
      },
    },
  };
}
