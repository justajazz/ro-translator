// Picks the speech recognition service. Only OpenAI for now; Google Speech-to-Text can be added here.
import { transcribeOpenAI } from "./openai.js";
import { t } from "../i18n.js";

export function getTranscriber(settings) {
  return async (blob) => {
    if (!settings.openaiKey) throw new Error(t("err_no_openai_key"));
    return transcribeOpenAI(blob, { apiKey: settings.openaiKey });
  };
}
