# Positive Coercion — Agent

The runnable rail for the [Positive Coercion](../Positive-Coercion) system: a proactive
behavioral-nudge agent on Telegram. It speaks first, at the right moment, from a persistent
profile — you never open an app.

This repo is the **rail** (proactive delivery + persistent profile + heartbeat). The **brain**
(what to nudge, when) stays human-curated in v0 and tightens as the system learns. Design source
of truth lives in the concept repo; this repo is where the concept becomes something that runs.

## Status: v0 — milestone 1 (delivery rail)

- [x] Bot can send a proactive message (`npm run ping`)
- [ ] Persistent profile for one person
- [ ] Heartbeat (cron) that fires at configured nudge windows
- [x] Claude generates a gain/remove nudge from the profile (`npm run nudge`)
- [ ] Reply capture + outcome log

## Setup (~5 min)

1. **Create the bot.** In Telegram, message [@BotFather](https://t.me/BotFather) → `/newbot` →
   follow prompts. It gives you a **bot token**.
2. `cp .env.example .env` and paste the token into `TELEGRAM_BOT_TOKEN`.
3. **Find your chat id.** Open your new bot in Telegram, send it any message, then:
   ```
   npm install
   npm run whoami
   ```
   Paste the printed id into `TELEGRAM_CHAT_ID` in `.env`.
4. **Prove the rail:**
   ```
   npm run ping
   ```
   You should get a Telegram message from your bot. That's the whole thesis in one line:
   the system speaks first.

## Scripts

- `npm run ping` — send yourself a proactive test message
- `npm run nudge [-- <goal-id>]` — have Claude write one nudge from `data/profile.json` and send it (needs `ANTHROPIC_API_KEY`). Expired goals are skipped; `expires` is the last active day, as `YYYY-MM-DD` in the person's timezone
- `npm run whoami` — print chat ids that have messaged the bot (setup helper)
- `npm run typecheck` — TypeScript check, no emit
