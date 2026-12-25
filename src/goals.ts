import type { Goal, Profile } from "./types.js";

/** Pick the goal with this id, or the first goal in the profile when no id is given. */
export function selectGoal(profile: Profile, goalId?: string): Goal {
  const { goals } = profile;
  const selected = goalId ? goals.find((goal) => goal.id === goalId) : goals[0];
  if (selected) return selected;

  if (goals.length === 0) throw new Error("No goals in the profile to nudge on.");
  const ids = goals.map((goal) => goal.id).join(", ");
  throw new Error(`No goal with id "${goalId}". Available: ${ids}`);
}
