export const CHAT_STORAGE_KEY = "letters-social.messages.v1";

export function conversationsFor(messages, profileId) {
  const conversations = {};
  for (const message of messages) {
    if (message.senderId !== profileId && message.recipientId !== profileId) continue;
    const isMine = message.senderId === profileId;
    const friendId = isMine ? message.recipientId : message.senderId;
    (conversations[friendId] ||= []).push({ ...message, sender: isMine ? "me" : "friend" });
  }
  return conversations;
}

export function loadMessages(storage, fallback) {
  try {
    const saved = JSON.parse(storage.getItem(CHAT_STORAGE_KEY));
    if (Array.isArray(saved) && saved.every(message => message
      && (typeof message.id === "string" || typeof message.id === "number")
      && Number.isInteger(message.senderId) && Number.isInteger(message.recipientId)
      && typeof message.text === "string" && typeof message.time === "string")) {
      return saved;
    }
  } catch {
    // Keep the chat usable when storage is unavailable or invalid.
  }
  return fallback;
}
