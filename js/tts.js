// Speaks Romanian text with the phone's own voices.

const norm = (lang) => String(lang ?? "").toLowerCase().replace("_", "-");

export function pickVoice(voices, lang = "ro-RO") {
  const want = norm(lang);
  const base = want.split("-")[0];
  return voices.find((v) => v.lang === lang)
    ?? voices.find((v) => norm(v.lang) === want)
    ?? voices.find((v) => norm(v.lang).split("-")[0] === base)
    ?? null;
}

export function speak(text, lang = "ro-RO") {
  const synth = globalThis.speechSynthesis;
  if (!synth || !text) return false;
  const voice = pickVoice(synth.getVoices(), lang);
  if (!voice) return false;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.95;
  synth.speak(utterance);
  return true;
}

// Voices load asynchronously in some browsers; touch the list early so it is ready on first tap.
globalThis.speechSynthesis?.getVoices();
