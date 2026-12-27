"use client";

import * as React from "react";
import { useLoad } from "@/lib/hooks";
import { getDeadlinesAction } from "@/lib/deadlines/actions";
import { groupByBucket } from "@/lib/deadlines/group";
import { isoDay } from "@/lib/format";
import { DeadlineList } from "@/components/deadlines/list";
import { DeadlineCalendar } from "@/components/deadlines/calendar";
import { DeadlineSummary } from "@/components/deadlines/summary";
import type { Deadline } from "@/lib/deadlines/types";

export default function DeadlinesPage() {
  const [items, setItems] = React.useState<Deadline[] | null>(null);
  useLoad(React.useCallback(() => getDeadlinesAction().then(setItems), []));
  const today = isoDay(new Date());

  return (
    <div className="space-y-5">
      <div className="space-y-1 border-b border-hairline pb-4">
        <h1 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Deadlines</h1>
        <p className="text-xs text-ink-2">Open milestones across your projects.</p>
      </div>
      {items === null ? (
        <p className="text-sm text-ink-2">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-2">No open milestones with a due date. Add one from a project.</p>
      ) : (
        <>
          <DeadlineSummary groups={groupByBucket(items, today)} />
          <DeadlineList items={items} today={today} />
          <DeadlineCalendar items={items} today={today} />
        </>
      )}
    </div>
  );
}
