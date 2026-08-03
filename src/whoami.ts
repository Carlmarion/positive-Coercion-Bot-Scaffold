import { getUpdates } from "./telegram.js";

/**
 * Setup helper. Message your bot once on Telegram, then run `npm run whoami`.
 * It prints the chat id(s) it has seen — paste the number into TELEGRAM_CHAT_ID.
 */
const updates = (await getUpdates()) as {
  result?: Array<{ message?: { chat?: { id?: number; first_name?: string } } }>;
};

const chats = new Map<number, string>();
for (const update of updates.result ?? []) {
  const chat = update.message?.chat;
  if (chat?.id !== undefined) {
    chats.set(chat.id, chat.first_name ?? "(unknown)");
  }
}

if (chats.size === 0) {
  console.log(
    "No chats seen yet. Open Telegram, send your bot any message, then run this again.",
  );
} else {
  console.log("Chats that have messaged your bot:");
  for (const [id, name] of chats) {
    console.log(`  ${id}  (${name})  ← paste this id into TELEGRAM_CHAT_ID`);
  }
}
