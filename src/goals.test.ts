import { test } from "node:test";
import assert from "node:assert/strict";
import { selectGoal } from "./goals.js";
import { parseProfile } from "./profile.js";

const person = { name: "Test User", chatId: "100200300", timezone: "Europe/Lisbon" };
const guitar = { id: "guitar", behavior: "Play guitar", target: "20 min/day" };
const cigarettes = {
  id: "cigarettes",
  behavior: "Cigarettes",
  targetPerDay: "3-4/day",
  horizon: "1 month",
};
const profile = parseProfile({ person, gainGoals: [guitar], removeGoals: [cigarettes] });

test("defaults to the first gain goal", () => {
  const selected = selectGoal(profile);
  assert.equal(selected.kind, "gain");
  assert.equal(selected.goal.id, "guitar");
});

test("selects a remove goal by id", () => {
  const selected = selectGoal(profile, "cigarettes");
  assert.equal(selected.kind, "remove");
  assert.equal(selected.goal.id, "cigarettes");
});

test("falls back to a remove goal when there are no gain goals", () => {
  const removeOnly = parseProfile({ person, gainGoals: [], removeGoals: [cigarettes] });
  assert.equal(selectGoal(removeOnly).kind, "remove");
});

test("throws on an unknown id and lists the available ones", () => {
  assert.throws(() => selectGoal(profile, "nope"), /"nope".*guitar, cigarettes/);
});

test("throws when the profile has no goals", () => {
  const empty = parseProfile({ person, gainGoals: [], removeGoals: [] });
  assert.throws(() => selectGoal(empty), /No goals/);
});
