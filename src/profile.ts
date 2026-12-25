import { readFileSync, writeFileSync } from "node:fs";
import type { Direction, Goal, NewGoal, Person, Profile } from "./types.js";

/** The local (gitignored) profile. */
const PROFILE_PATH = "data/profile.json";

function fail(msg: string): never {
  throw new Error(`Invalid profile: ${msg}`);
}

function asRecord(v: unknown, ctx: string): Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    fail(`${ctx} must be an object`);
  }
  return v as Record<string, unknown>;
}

function asString(v: unknown, ctx: string): string {
  if (typeof v !== "string" || v.length === 0) fail(`${ctx} must be a non-empty string`);
  return v;
}

function optString(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

function parsePerson(raw: unknown): Person {
  const o = asRecord(raw, "person");
  return {
    name: asString(o.name, "person.name"),
    chatId: asString(o.chatId, "person.chatId"),
    timezone: asString(o.timezone, "person.timezone"),
  };
}

function asDirection(v: unknown, ctx: string): Direction {
  if (v !== "gain" && v !== "remove") fail(`${ctx} must be "gain" or "remove"`);
  return v;
}

function parseGoal(raw: unknown, i: number): Goal {
  const o = asRecord(raw, `goals[${i}]`);
  return {
    id: asString(o.id, `goals[${i}].id`),
    name: asString(o.name, `goals[${i}].name`),
    direction: asDirection(o.direction, `goals[${i}].direction`),
    target: optString(o.target),
    cadence: o.cadence === "weekly" ? "weekly" : "daily",
    window: optString(o.window),
    cue: optString(o.cue),
    expires: optString(o.expires),
  };
}

function parseGoals(raw: unknown): Goal[] {
  const goals = asArray(raw, "goals").map(parseGoal);
  const ids = new Set<string>();
  for (const { id } of goals) {
    if (ids.has(id)) fail(`goal id "${id}" is used more than once`);
    ids.add(id);
  }
  return goals;
}

function asArray(v: unknown, ctx: string): unknown[] {
  if (!Array.isArray(v)) fail(`${ctx} must be an array`);
  return v;
}

/** Validate a raw object into a Profile. Pure — no filesystem, so it is easy to test. */
export function parseProfile(raw: unknown): Profile {
  const o = asRecord(raw, "profile");
  return {
    person: parsePerson(o.person),
    goals: parseGoals(o.goals),
  };
}

/** Turn a goal name into a readable id: "Read more books" becomes "read-more-books". */
function goalId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

/** Create a goal from its name. Returns a new profile; the one passed in is unchanged. */
export function addGoal(profile: Profile, goal: NewGoal): Profile {
  return parseProfile({
    ...profile,
    goals: [...profile.goals, { ...goal, id: goalId(goal.name) }],
  });
}

/** Read and validate a profile from disk. */
export function loadProfile(path = PROFILE_PATH): Profile {
  const text = readFileSync(path, "utf8");
  return parseProfile(JSON.parse(text));
}

/** Write a profile to disk, so goals created while running persist. */
export function saveProfile(profile: Profile, path = PROFILE_PATH): void {
  writeFileSync(path, `${JSON.stringify(profile, null, 2)}\n`);
}
