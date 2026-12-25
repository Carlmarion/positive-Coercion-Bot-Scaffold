import { loadProfile } from "./profile.js";
import { expiryStatus } from "./expiry.js";
import { selectGoal } from "./goals.js";
import { generateNudge } from "./claude.js";
import { sendMessage } from "./telegram.js";

/**
 * Fire one real nudge now. The brain (Claude) reads the profile + the moment
 * and writes the message; the rail (Telegram) delivers it.
 *
 *   npm run nudge            → first active goal in the profile
 *   npm run nudge -- <id>    → a specific goal by id; refused if it has expired
 */
const profile = loadProfile();
const now = new Date();

for (const { id } of profile.goals.filter(
  (goal) => expiryStatus(goal, now, profile.person.timezone) === "unreadable",
)) {
  console.warn(`Skipping "${id}": its expiry is not a YYYY-MM-DD date.`);
}

const goal = selectGoal(profile, now, process.argv[2]);

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.person.timezone,
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
}).format(now);

const nudge = await generateNudge(profile.person, goal, localTime);
await sendMessage(nudge, profile.person.chatId);
console.log(`[${goal.direction}] ${goal.id} @ ${localTime} — sent:\n${nudge}`);
