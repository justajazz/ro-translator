// Keyboard rules for the message field.

// On a computer Enter sends and Shift+Enter makes a new line. On a phone Enter makes a new line,
// because pasted chats have many lines; the send button sends there. Ctrl/Cmd+Enter sends everywhere.
export function isSendKey(event, { touch }) {
  if (event.key !== "Enter" || event.isComposing) return false;
  if (event.ctrlKey || event.metaKey) return true;
  return !touch && !event.shiftKey;
}
