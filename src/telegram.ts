import { config } from "./config.js";

const API_BASE = "https://api.telegram.org";

/**
 * Send a message from the bot to a chat. This is the delivery rail —
 * proactive, one-directional, the thing the whole system is built to do:
 * speak first, at the right moment, into a channel the user already lives in.
 */
export async function sendMessage(text: string, chatId?: string): Promise<void> {
  const token = config.telegramBotToken();
  const target = chatId ?? config.telegramChatId();

  const response = await fetch(`${API_BASE}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: target, text }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram sendMessage failed (${response.status}): ${body}`);
  }
}

/**
 * Fetch recent updates for the bot. Used once, during setup, to discover
 * your own chat id after you message the bot for the first time.
 */
export async function getUpdates(): Promise<unknown> {
  const token = config.telegramBotToken();
  const response = await fetch(`${API_BASE}/bot${token}/getUpdates`);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram getUpdates failed (${response.status}): ${body}`);
  }
  return response.json();
}
