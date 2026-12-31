import test from "node:test";
import assert from "node:assert/strict";
import { CHAT_STORAGE_KEY, conversationsFor, loadMessages } from "./conversations.js";

const messages = [
  { id: "a", text: "Chào Anh", senderId: 6, recipientId: 1, time: "10:00" },
  { id: "b", text: "Chào Huy", senderId: 1, recipientId: 6, time: "10:01" },
  { id: "c", text: "Chào Bảo", senderId: 6, recipientId: 2, time: "10:02" }
];

test("switching profiles keeps both sides of the conversation with correct senders", () => {
  const huy = conversationsFor(messages, 6);
  const anh = conversationsFor(messages, 1);
  assert.deepEqual(huy[1].map(message => message.id), ["a", "b"]);
  assert.deepEqual(anh[6].map(message => message.id), ["a", "b"]);
  assert.deepEqual(huy[1].map(message => message.sender), ["me", "friend"]);
  assert.deepEqual(anh[6].map(message => message.sender), ["friend", "me"]);
  assert.equal(anh[2], undefined);
  assert.deepEqual(conversationsFor(messages, 3), {});
});

test("saved messages survive reload and keep both perspectives", () => {
  const storage = { getItem: key => key === CHAT_STORAGE_KEY ? JSON.stringify(messages) : null };
  const restored = loadMessages(storage, []);
  assert.deepEqual(restored, messages);
  assert.equal(conversationsFor(restored, 1)[6][1].sender, "me");
});

test("missing, corrupt or blocked storage falls back safely", () => {
  for (const value of [null, "invalid", "{}", "[null]", '[{"text":"bad"}]']) {
    assert.deepEqual(loadMessages({ getItem: () => value }, messages), messages);
  }
  assert.deepEqual(loadMessages({ getItem() { throw new Error("blocked"); } }, messages), messages);
  assert.deepEqual(loadMessages({ getItem: () => "[]" }, messages), []);
});
