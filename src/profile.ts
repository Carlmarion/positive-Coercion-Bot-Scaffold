import { readFileSync } from "node:fs";
import type { GainGoal, Person, Profile, RemoveGoal } from "./types.js";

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

function parseGainGoal(raw: unknown, i: number): GainGoal {
  const o = asRecord(raw, `gainGoals[${i}]`);
  const cadence = o.cadence === "weekly" ? "weekly" : "daily";
  return {
    id: asString(o.id, `gainGoals[${i}].id`),
    behavior: asString(o.behavior, `gainGoals[${i}].behavior`),
    target: asString(o.target, `gainGoals[${i}].target`),
    cadence,
    window: optString(o.window),
    cue: optString(o.cue),
    expires: optString(o.expires),
  };
}

function parseRemoveGoal(raw: unknown, i: number): RemoveGoal {
  const o = asRecord(raw, `removeGoals[${i}]`);
  const strategy = o.strategy === "stop" ? "stop" : "taper";
  const baseline = typeof o.baselinePerDay === "number" ? o.baselinePerDay : null;
  return {
    id: asString(o.id, `removeGoals[${i}].id`),
    behavior: asString(o.behavior, `removeGoals[${i}].behavior`),
    strategy,
    baselinePerDay: baseline,
    targetPerDay: asString(o.targetPerDay, `removeGoals[${i}].targetPerDay`),
    horizon: asString(o.horizon, `removeGoals[${i}].horizon`),
    window: optString(o.window),
  };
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
    gainGoals: asArray(o.gainGoals, "gainGoals").map(parseGainGoal),
    removeGoals: asArray(o.removeGoals, "removeGoals").map(parseRemoveGoal),
  };
}

/** Read and validate a profile from disk. Defaults to the local (gitignored) profile. */
export function loadProfile(path = "data/profile.json"): Profile {
  const text = readFileSync(path, "utf8");
  return parseProfile(JSON.parse(text));
}
