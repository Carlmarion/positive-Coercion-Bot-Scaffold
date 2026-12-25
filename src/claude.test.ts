import { test } from "node:test";
import assert from "node:assert/strict";
import type Anthropic from "@anthropic-ai/sdk";
import { nudgeText } from "./claude.js";

function reply(text: string, stop_reason: Anthropic.StopReason) {
  const content: Anthropic.TextBlock[] = [{ type: "text", text, citations: null }];
  return { content, stop_reason };
}

test("returns the trimmed text of a complete reply", () => {
  assert.equal(nudgeText(reply("  Guitar is by the couch.\n", "end_turn")), "Guitar is by the couch.");
});

test("throws on a truncated reply", () => {
  assert.throws(() => nudgeText(reply("Guitar is by", "max_tokens")), /max_tokens/);
});

test("throws on a refusal", () => {
  assert.throws(() => nudgeText(reply("I can't", "refusal")), /refusal/);
});

test("throws on an empty reply", () => {
  assert.throws(() => nudgeText(reply("  ", "end_turn")), /empty/);
});
