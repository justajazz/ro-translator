// Removes WhatsApp timestamps and sender names from pasted chat lines.
// iOS copy:      [21:13, 27/11/2026] Name: text
// Android export: 27/11/2026, 21:13 - Name: text
const IOS_LINE = /^\[\d{1,2}:\d{2}(?::\d{2})?,\s*\d{1,2}[./]\d{1,2}[./]\d{2,4}\]\s*[^:\n]+:\s?/;
const ANDROID_LINE = /^\d{1,2}[./]\d{1,2}[./]\d{2,4},\s*\d{1,2}:\d{2}(?:\s?[AaPp][Mm])?\s*-\s*[^:\n]+:\s?/;

export function stripChatExport(text) {
  const lines = text.split("\n");
  let matched = false;
  const cleaned = lines.map((line) => {
    for (const pattern of [IOS_LINE, ANDROID_LINE]) {
      if (pattern.test(line)) {
        matched = true;
        return line.replace(pattern, "");
      }
    }
    return line;
  });
  return matched ? cleaned.join("\n") : text;
}
