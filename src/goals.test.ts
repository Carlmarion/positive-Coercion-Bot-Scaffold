import { test } from "node:test";
import assert from "node:assert/strict";
import { selectGoal } from "./goals.js";
import { addGoal, parseProfile } from "./profile.js";

const empty = parseProfile({
  person: { name: "Test User", chatId: "100200300", timezone: "Europe/Lisbon" },
  goals: [],
});
const profile = addGoal(addGoal(empty, { name: "Goal A", direction: "gain" }), {
  name: "Goal B",
  direction: "remove",
});

test("defaults to the first goal", () => {
  assert.equal(selectGoal(profile).id, "goal-a");
});

test("selects a goal by id", () => {
  assert.equal(selectGoal(profile, "goal-b").direction, "remove");
});

test("defaults to a remove goal when it is the only one", () => {
  const removeOnly = addGoal(empty, { name: "Goal B", direction: "remove" });
  assert.equal(selectGoal(removeOnly).id, "goal-b");
});

test("throws on an unknown id and lists the available ones", () => {
  assert.throws(() => selectGoal(profile, "nope"), /"nope".*goal-a, goal-b/);
});

test("throws when the profile has no goals", () => {
  assert.throws(() => selectGoal(empty), /No goals/);
});
