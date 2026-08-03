import { sendMessage } from "./telegram.js";

/**
 * Smallest real proof: the agent speaks first, unprompted, into your Telegram.
 * Run with `npm run ping` once .env holds a bot token and your chat id.
 */
await sendMessage(
  "Positive Coercion agent online. This is the rail — I speak first, you don't open anything.",
);
console.log("Sent. Check your Telegram.");
