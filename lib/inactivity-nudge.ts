import { STALE_DAYS, isStale } from "@/lib/department/metrics";

const DAY_MS = 86_400_000;

export interface InactivityNudge {
  /** Whole days since the last activity. */
  days: number;
  message: string;
}

/**
 * A prompt for a project that has gone quiet, matching the department's stalled rule so the
 * student and the department see the same thing. Archived and drafted-but-unreadable dates give none.
 */
export function getInactivityNudge(
  project: { status: string; last_activity?: string | null },
  now = Date.now(),
): InactivityNudge | null {
  if (project.status.toLowerCase() === "archived") return null;
  if (!isStale(project.last_activity ?? undefined, now)) return null;
  const days = Math.floor((now - Date.parse(project.last_activity as string)) / DAY_MS);
  return {
    days,
    message: `No activity for ${days} days (after ${STALE_DAYS}, your department sees this project as stalled). Log a milestone or post an update to keep it moving.`,
  };
}
