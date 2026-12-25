import { test } from "node:test";
import assert from "node:assert/strict";
import { expiryStatus } from "./expiry.js";
import type { Goal } from "./types.js";

function goalExpiring(expires: string | null): Goal {
  return {
    id: "goal-a",
    name: "Goal A",
    direction: "gain",
    target: null,
    cadence: "daily",
    window: null,
    cue: null,
    expires,
  };
}

test("a goal without an expiry is always active", () => {
  assert.equal(expiryStatus(goalExpiring(null), new Date(), "UTC"), "active");
});

test("a goal is active through the end of its expiry day, then expired", () => {
  const goal = goalExpiring("2026-03-10");
  assert.equal(expiryStatus(goal, new Date("2026-03-10T23:59:59Z"), "UTC"), "active");
  assert.equal(expiryStatus(goal, new Date("2026-03-11T00:00:00Z"), "UTC"), "expired");
});

test("the day ends in the person's timezone, not in UTC", () => {
  const goal = goalExpiring("2026-03-10");
  const now = new Date("2026-03-11T02:00:00Z");
  assert.equal(expiryStatus(goal, now, "America/New_York"), "active");
  assert.equal(expiryStatus(goal, new Date("2026-03-10T16:00:00Z"), "Asia/Tokyo"), "expired");
});

test("follows daylight saving time when the day ends", () => {
  const goal = goalExpiring("2026-07-10"); // Lisbon is UTC+1 in summer
  assert.equal(expiryStatus(goal, new Date("2026-07-10T22:59:59Z"), "Europe/Lisbon"), "active");
  assert.equal(expiryStatus(goal, new Date("2026-07-10T23:00:00Z"), "Europe/Lisbon"), "expired");
});

test("anything but a real calendar date is unreadable", () => {
  for (const expires of ["next month", "2026-02-30", "2026-3-1", "2026-13-01"]) {
    assert.equal(expiryStatus(goalExpiring(expires), new Date(), "UTC"), "unreadable", expires);
  }
});
