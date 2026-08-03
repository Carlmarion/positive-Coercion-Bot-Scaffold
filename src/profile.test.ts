import { test } from "node:test";
import assert from "node:assert/strict";
import { parseProfile } from "./profile.js";

function validRaw() {
  return {
    person: { name: "Test User", chatId: "100200300", timezone: "Europe/Lisbon" },
    gainGoals: [
      { id: "guitar", behavior: "Play guitar", target: "20 min/day", cadence: "daily" },
    ],
    removeGoals: [
      {
        id: "cigarettes",
        behavior: "Cigarettes",
        strategy: "taper",
        targetPerDay: "3-4/day",
        horizon: "1 month",
      },
    ],
  };
}

test("parses a valid profile", () => {
  const p = parseProfile(validRaw());
  assert.equal(p.person.chatId, "100200300");
  assert.equal(p.gainGoals[0]?.behavior, "Play guitar");
  assert.equal(p.removeGoals[0]?.strategy, "taper");
});

test("defaults gain cadence to daily when absent", () => {
  const raw = validRaw();
  delete (raw.gainGoals[0] as Record<string, unknown>).cadence;
  const p = parseProfile(raw);
  assert.equal(p.gainGoals[0]?.cadence, "daily");
});

test("coerces missing optional fields to null", () => {
  const p = parseProfile(validRaw());
  assert.equal(p.gainGoals[0]?.window, null);
  assert.equal(p.gainGoals[0]?.cue, null);
  assert.equal(p.removeGoals[0]?.baselinePerDay, null);
});

test("keeps a provided baseline number", () => {
  const raw = validRaw();
  (raw.removeGoals[0] as Record<string, unknown>).baselinePerDay = 15;
  const p = parseProfile(raw);
  assert.equal(p.removeGoals[0]?.baselinePerDay, 15);
});

test("throws when person.chatId is missing", () => {
  const raw = validRaw();
  delete (raw.person as Record<string, unknown>).chatId;
  assert.throws(() => parseProfile(raw), /chatId/);
});

test("throws when a gain goal lacks a behavior", () => {
  const raw = validRaw();
  delete (raw.gainGoals[0] as Record<string, unknown>).behavior;
  assert.throws(() => parseProfile(raw), /behavior/);
});

test("throws on a non-object", () => {
  assert.throws(() => parseProfile(null), /profile/i);
});
