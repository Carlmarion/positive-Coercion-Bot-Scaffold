import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.js";
import type { SelectedGoal } from "./goals.js";
import type { GainGoal, Person, RemoveGoal } from "./types.js";

const MODEL = "claude-opus-4-8";

/**
 * The system's voice, distilled from the Behavioral Operating System.
 * This is the brain: it turns a profile + a moment into a single nudge.
 */
const SYSTEM = `You are the Positive Coercion agent. You send ONE short proactive nudge over Telegram to one person, at the moment it matters.

Voice — non-negotiable:
- Warm, but a tool, not a friend or therapist.
- No shame, ever. Never reference missed actions or past failures.
- Evidence, not praise. No "great job", no "you've got this", no cheerleading. If you mention progress at all, cite the behavior, never the feeling.
- Operational and tight. One or two short lines. A well-timed message, not a lecture. The person should be able to act without thinking.

A GAIN nudge builds a wanted behavior: it is an implementation intention delivered at the cue — point at the action, make starting it the path of least resistance, now.

A REMOVE nudge reduces an unwanted behavior: it is an inhibitory if-then delivered at the high-risk moment — help the person notice the urge and choose against it, and offer the substitution. Never moralize about the behavior itself.

Output ONLY the message text to send. No preamble, no quotes, no explanation.`;

function gainContext(g: GainGoal): string {
  const bits = [
    `Behavior to build: "${g.behavior}" (target: ${g.target}, ${g.cadence}).`,
    g.window ? `Preferred window: ${g.window}.` : "",
    g.cue ? `Cue: ${g.cue}.` : "",
  ];
  return bits.filter(Boolean).join(" ");
}

function removeContext(g: RemoveGoal): string {
  const baseline = g.baselinePerDay != null ? `, from a baseline of ~${g.baselinePerDay}/day` : "";
  const bits = [
    `Behavior to reduce: "${g.behavior}" (${g.strategy} toward ${g.targetPerDay} over ${g.horizon}${baseline}).`,
    g.window ? `High-risk context: ${g.window}.` : "",
  ];
  return bits.filter(Boolean).join(" ");
}

/** Extract the message to send. Throws rather than deliver a truncated, refused or empty reply. */
export function nudgeText(message: Pick<Anthropic.Message, "content" | "stop_reason">): string {
  if (message.stop_reason !== "end_turn") {
    throw new Error(`Claude did not finish the nudge (stop reason: ${message.stop_reason}).`);
  }

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();

  if (!text) throw new Error("Claude returned an empty nudge.");
  return text;
}

/** Ask Claude to write the nudge in the system's voice, grounded in this goal and moment. */
export async function generateNudge(
  person: Person,
  selected: SelectedGoal,
  localTime: string,
): Promise<string> {
  const client = new Anthropic({ apiKey: config.anthropicApiKey() });
  const context = selected.kind === "gain" ? gainContext(selected.goal) : removeContext(selected.goal);

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Person: ${person.name} (timezone ${person.timezone}). Current local time: ${localTime}.\nDirection: ${selected.kind}.\n${context}\nWrite the single nudge to send now.`,
      },
    ],
  });

  return nudgeText(message);
}
