import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addGoal, loadProfile, parseProfile, saveProfile } from "./profile.js";

const person = { name: "Test User", chatId: "100200300", timezone: "Europe/Lisbon" };
const goal = { id: "goal-a", name: "Goal A", direction: "gain" };

test("a person can have a profile before they have any goals", () => {
  assert.deepEqual(parseProfile({ person, goals: [] }), { person, goals: [] });
});

test("the committed example is a valid profile", () => {
  assert.deepEqual(loadProfile("data/profile.example.json").goals, []);
});

test("fills in defaults for a goal with only a name and direction", () => {
  assert.deepEqual(parseProfile({ person, goals: [goal] }).goals, [
    { ...goal, target: null, cadence: "daily", window: null, cue: null, expires: null },
  ]);
});

test("creates named goals in either direction without changing the original", () => {
  const empty = parseProfile({ person, goals: [] });
  const one = addGoal(empty, { name: "Goal A", direction: "gain", target: "Some target" });
  const two = addGoal(one, { name: "Another goal!", direction: "remove", cadence: "weekly" });

  assert.equal(empty.goals.length, 0);
  assert.deepEqual(
    two.goals.map(({ id, name, direction }) => ({ id, name, direction })),
    [
      { id: "goal-a", name: "Goal A", direction: "gain" },
      { id: "another-goal", name: "Another goal!", direction: "remove" },
    ],
  );
  assert.equal(two.goals[0]?.target, "Some target");
  assert.equal(two.goals[1]?.cadence, "weekly");
});

test("keeps accented and non-Latin names usable as ids", () => {
  const empty = parseProfile({ person, goals: [] });
  assert.equal(addGoal(empty, { name: "Été actif", direction: "gain" }).goals[0]?.id, "été-actif");
  assert.equal(addGoal(empty, { name: "読書", direction: "gain" }).goals[0]?.id, "読書");
});

test("rejects a new goal whose name is empty or already taken", () => {
  const profile = parseProfile({ person, goals: [goal] });
  assert.throws(() => addGoal(profile, { name: " ", direction: "gain" }), /goals\[1\]\.id/);
  assert.throws(() => addGoal(profile, { name: "goal a", direction: "remove" }), /"goal-a"/);
});

test("a created goal survives saving and loading", () => {
  const dir = mkdtempSync(join(tmpdir(), "profile-"));
  try {
    const path = join(dir, "profile.json");
    const profile = addGoal(parseProfile({ person, goals: [] }), { name: "Goal A", direction: "gain" });
    saveProfile(profile, path);
    assert.deepEqual(loadProfile(path), profile);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("throws when person.chatId is missing", () => {
  const { chatId: _, ...withoutChatId } = person;
  assert.throws(() => parseProfile({ person: withoutChatId, goals: [] }), /chatId/);
});

test("throws when a goal lacks a name", () => {
  assert.throws(() => parseProfile({ person, goals: [{ ...goal, name: "" }] }), /name/);
});

test("throws on an unknown direction", () => {
  assert.throws(() => parseProfile({ person, goals: [{ ...goal, direction: "up" }] }), /direction/);
});

test("throws on a non-object", () => {
  assert.throws(() => parseProfile(null), /profile/i);
});
