import "dotenv/config";

/** Read a required env var or fail loudly — no silent undefined. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required env var ${name}. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

export const config = {
  telegramBotToken: () => required("TELEGRAM_BOT_TOKEN"),
  telegramChatId: () => required("TELEGRAM_CHAT_ID"),
  anthropicApiKey: () => required("ANTHROPIC_API_KEY"),
};
