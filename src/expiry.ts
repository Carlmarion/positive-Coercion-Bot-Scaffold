import type { Goal } from "./types.js";

export type ExpiryStatus = "active" | "expired" | "unreadable";

/** The calendar date (YYYY-MM-DD) at this moment in the given timezone. */
function localDate(now: Date, timezone: string): string {
  // Swedish formatting is ISO 8601, so dates compare correctly as strings.
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * Whether a goal can still be nudged. `expires` is the last active day, so the goal
 * ends at midnight after it in the person's timezone. Anything that is not a real
 * date is "unreadable": we cannot tell whether that goal has ended.
 */
export function expiryStatus(goal: Goal, now: Date, timezone: string): ExpiryStatus {
  if (goal.expires === null) return "active";
  if (!isCalendarDate(goal.expires)) return "unreadable";
  return localDate(now, timezone) <= goal.expires ? "active" : "expired";
}
