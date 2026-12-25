import { loadProfile } from "./profile.js";
import { selectGoal } from "./goals.js";
import { generateNudge } from "./claude.js";
import { sendMessage } from "./telegram.js";

/**
 * Fire one real nudge now. The brain (Claude) reads the profile + the moment
 * and writes the message; the rail (Telegram) delivers it.
 *
 *   npm run nudge            → first goal (gain goals before remove goals)
 *   npm run nudge -- <id>    → a specific goal by id (gain or remove)
 */
const profile = loadProfile();
const selected = selectGoal(profile, process.argv[2]);

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.person.timezone,
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
}).format(new Date());

const nudge = await generateNudge(profile.person, selected, localTime);
await sendMessage(nudge, profile.person.chatId);
console.log(`[${selected.kind}] ${selected.goal.id} @ ${localTime} — sent:\n${nudge}`);
