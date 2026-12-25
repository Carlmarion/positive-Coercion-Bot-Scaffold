/** The person the agent works with. One profile per person. */
export interface Person {
  name: string;
  chatId: string;
  timezone: string;
}

/** Build a wanted behavior (gain) or reduce an unwanted one (remove). */
export type Direction = "gain" | "remove";

/** Something the person wants to change. Named by them and created at any time. */
export interface Goal {
  id: string; // derived from the name on creation, stable afterwards
  name: string; // in the person's own words
  direction: Direction;
  target: string | null; // what success looks like, free text
  cadence: "daily" | "weekly";
  window: string | null; // when a nudge helps most, free text
  cue: string | null; // what triggers the behavior
  expires: string | null; // last active day (YYYY-MM-DD) for time-boxed goals
}

/** What is needed to create a goal; everything else has a default. */
export type NewGoal = Pick<Goal, "name" | "direction"> & Partial<Omit<Goal, "id">>;

/** Who the person is and what they are working on. Goals start empty and grow over time. */
export interface Profile {
  person: Person;
  goals: Goal[];
}
