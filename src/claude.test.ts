import { test } from "node:test";
import assert from "node:assert/strict";
import type Anthropic from "@anthropic-ai/sdk";
import { goalContext, nudgeText } from "./claude.js";
import type { Goal } from "./types.js";

function reply(text: string, stop_reason: Anthropic.StopReason) {
  const content: Anthropic.TextBlock[] = [{ type: "text", text, citations: null }];
  return { content, stop_reason };
}

test("returns the trimmed text of a complete reply", () => {
  assert.equal(nudgeText(reply("  Start now.\n", "end_turn")), "Start now.");
});

test("throws on a truncated reply", () => {
  assert.throws(() => nudgeText(reply("Start", "max_tokens")), /max_tokens/);
});

test("throws on a refusal", () => {
  assert.throws(() => nudgeText(reply("I can't", "refusal")), /refusal/);
});

test("throws on an empty reply", () => {
  assert.throws(() => nudgeText(reply("  ", "end_turn")), /empty/);
});

const goal: Goal = {
  id: "goal-a",
  name: "Goal A",
  direction: "gain",
  target: null,
  cadence: "daily",
  window: null,
  cue: null,
  expires: null,
};

test("describes a goal that only has a name and direction", () => {
  assert.equal(goalContext(goal), 'Behavior to build: "Goal A" (daily).');
});

test("describes a remove goal with all its details", () => {
  assert.equal(
    goalContext({ ...goal, direction: "remove", target: "less often", window: "evening", cue: "boredom" }),
    'Behavior to reduce: "Goal A" (daily). Target: less often. High-risk window: evening. Cue: boredom.',
  );
});
