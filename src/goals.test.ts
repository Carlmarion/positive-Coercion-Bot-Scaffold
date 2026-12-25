import { test } from "node:test";
import assert from "node:assert/strict";
import { selectGoal } from "./goals.js";
import { addGoal, parseProfile } from "./profile.js";

const empty = parseProfile({
  person: { name: "Test User", chatId: "100200300", timezone: "Europe/Lisbon" },
  goals: [],
});
const now = new Date("2026-03-10T12:00:00Z");
const profile = addGoal(addGoal(empty, { name: "Goal A", direction: "gain" }), {
  name: "Goal B",
  direction: "remove",
});

test("defaults to the first goal", () => {
  assert.equal(selectGoal(profile, now).id, "goal-a");
});

test("selects a goal by id", () => {
  assert.equal(selectGoal(profile, now, "goal-b").direction, "remove");
});

test("defaults to a remove goal when it is the only one", () => {
  const removeOnly = addGoal(empty, { name: "Goal B", direction: "remove" });
  assert.equal(selectGoal(removeOnly, now).id, "goal-b");
});

test("throws on an unknown id and lists the available ones", () => {
  assert.throws(() => selectGoal(profile, now, "nope"), /"nope".*goal-a, goal-b/);
});

test("throws when the profile has no goals", () => {
  assert.throws(() => selectGoal(empty, now), /No goals/);
});

const withEnded = (expires: string) =>
  addGoal(addGoal(empty, { name: "Ended", direction: "gain", expires }), {
    name: "Goal B",
    direction: "remove",
    expires: "2026-03-10",
  });

test("skips goals that expired or have an unreadable expiry by default", () => {
  assert.equal(selectGoal(withEnded("2026-03-09"), now).id, "goal-b");
  assert.equal(selectGoal(withEnded("next month"), now).id, "goal-b");
});

test("refuses an expired or unreadable goal even when asked for by id", () => {
  assert.throws(() => selectGoal(withEnded("2026-03-09"), now, "ended"), /expired after 2026-03-09/);
  assert.throws(() => selectGoal(withEnded("next month"), now, "ended"), /YYYY-MM-DD/);
});

test("throws when every goal has expired", () => {
  const later = new Date("2026-03-11T12:00:00Z");
  assert.throws(() => selectGoal(withEnded("2026-03-09"), later), /No active goals/);
});
