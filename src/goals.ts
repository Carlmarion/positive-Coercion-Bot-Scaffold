import type { GainGoal, Profile, RemoveGoal } from "./types.js";

/** A goal tagged with its direction, so the two can never get out of sync. */
export type SelectedGoal =
  | { kind: "gain"; goal: GainGoal }
  | { kind: "remove"; goal: RemoveGoal };

/** Pick the goal with this id, or the first goal (gain before remove) when no id is given. */
export function selectGoal(profile: Profile, goalId?: string): SelectedGoal {
  const goals: SelectedGoal[] = [
    ...profile.gainGoals.map((goal) => ({ kind: "gain" as const, goal })),
    ...profile.removeGoals.map((goal) => ({ kind: "remove" as const, goal })),
  ];

  const selected = goalId ? goals.find(({ goal }) => goal.id === goalId) : goals[0];
  if (selected) return selected;

  if (goals.length === 0) throw new Error("No goals in the profile to nudge on.");
  const ids = goals.map(({ goal }) => goal.id).join(", ");
  throw new Error(`No goal with id "${goalId}". Available: ${ids}`);
}
