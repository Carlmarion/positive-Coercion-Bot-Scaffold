/** The person the agent works with. One profile per person. */
export interface Person {
  name: string;
  chatId: string;
  timezone: string;
}

/** A behavior to build. The gain direction of the central lever. */
export interface GainGoal {
  id: string;
  behavior: string; // "Play guitar"
  target: string; // "20 min/day"
  cadence: "daily" | "weekly";
  window: string | null; // when it fits, e.g. "evening ~20:00" — the nudge time
  cue: string | null; // the trigger that fires the behavior
  expires: string | null; // for time-boxed goals, e.g. "end of this week"
}

/**
 * A behavior to reduce or stop. The remove direction of the lever.
 * `taper` shapes the behavior downward over a horizon toward a target rate;
 * `stop` aims for zero. Baseline may be unknown at first and measured in week 1.
 */
export interface RemoveGoal {
  id: string;
  behavior: string; // "Cigarettes"
  strategy: "taper" | "stop";
  baselinePerDay: number | null; // current rate; null = measure first
  targetPerDay: string; // "3-4/day"
  horizon: string; // "1 month"
  window: string | null; // high-risk window(s) where the urge tends to hit
}

export interface Profile {
  person: Person;
  gainGoals: GainGoal[];
  removeGoals: RemoveGoal[];
}
