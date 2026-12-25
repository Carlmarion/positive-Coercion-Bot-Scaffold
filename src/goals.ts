import { expiryStatus } from "./expiry.js";
import type { Goal, Profile } from "./types.js";

/** Pick the goal with this id, or the first active goal when no id is given. Never an expired one. */
export function selectGoal(profile: Profile, now: Date, goalId?: string): Goal {
  const { goals, person } = profile;
  if (goals.length === 0) throw new Error("No goals in the profile to nudge on.");

  const status = (goal: Goal) => expiryStatus(goal, now, person.timezone);
  if (!goalId) {
    const firstActive = goals.find((goal) => status(goal) === "active");
    if (!firstActive) throw new Error("No active goals in the profile to nudge on.");
    return firstActive;
  }

  const goal = goals.find(({ id }) => id === goalId);
  if (!goal) {
    const ids = goals.map(({ id }) => id).join(", ");
    throw new Error(`No goal with id "${goalId}". Available: ${ids}`);
  }
  if (status(goal) === "expired") throw new Error(`Goal "${goalId}" expired after ${goal.expires}.`);
  if (status(goal) === "unreadable") {
    throw new Error(`Goal "${goalId}" has an expiry that is not a YYYY-MM-DD date.`);
  }
  return goal;
}
