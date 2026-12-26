"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { getMilestonesAction } from "@/lib/project/milestones";
import { getInactivityNudge } from "@/lib/inactivity-nudge";
import { latest } from "@/lib/department/metrics";

/**
 * Prompts the owner when a project has gone quiet. Last activity is the newest of the project's own
 * edit, its stage history and completed milestones, so work logged anywhere resets the clock.
 */
export function InactivityNudge({
  projectId,
  status,
  updatedAt,
  activityDates = [],
  now,
}: {
  projectId: string;
  status: string;
  updatedAt?: string;
  activityDates?: ReadonlyArray<string | null | undefined>;
  now?: number;
}) {
  const [milestoneDates, setMilestoneDates] = React.useState<string[] | null>(null);
  React.useEffect(() => {
    let live = true;
    getMilestonesAction(projectId).then(
      (items) => live && setMilestoneDates(items.map((m) => m.done_at).filter((d): d is string => !!d)),
      () => live && setMilestoneDates([]),
    );
    return () => {
      live = false;
    };
  }, [projectId]);

  // Say nothing until milestones are known, so the prompt never flashes for a project with recent work.
  if (milestoneDates === null) return null;
  const nudge = getInactivityNudge({ status, last_activity: latest(updatedAt, ...activityDates, ...milestoneDates) }, now);
  if (!nudge) return null;
  return (
    <div role="status" className="flex items-start gap-2 rounded-lg border border-hairline bg-fill p-3 text-xs text-ink-2">
      <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{nudge.message}</p>
    </div>
  );
}
