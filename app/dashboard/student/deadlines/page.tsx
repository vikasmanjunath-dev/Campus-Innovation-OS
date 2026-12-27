"use client";

import * as React from "react";
import { useLoad } from "@/lib/hooks";
import { getDeadlinesAction } from "@/lib/deadlines/actions";
import { filterDeadlines, groupByBucket, projectsIn } from "@/lib/deadlines/group";
import { isoDay } from "@/lib/format";
import { ExportCalendar } from "@/components/deadlines/export-button";
import { DeadlineList } from "@/components/deadlines/list";
import { DeadlineCalendar } from "@/components/deadlines/calendar";
import { DeadlineSummary } from "@/components/deadlines/summary";
import type { Deadline } from "@/lib/deadlines/types";

export default function DeadlinesPage() {
  const [items, setItems] = React.useState<Deadline[] | null>(null);
  useLoad(React.useCallback(() => getDeadlinesAction().then(setItems), []));
  const today = isoDay(new Date());
  const [projectId, setProjectId] = React.useState("");
  const [query, setQuery] = React.useState("");
  const shown = filterDeadlines(items ?? [], projectId, query);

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
          <div className="flex flex-wrap gap-2">
            <select aria-label="Filter by project" value={projectId} onChange={(e) => setProjectId(e.target.value)}
              className="min-h-[36px] rounded-lg border border-hairline bg-surface px-3 text-sm text-ink">
              <option value="">All projects</option>
              {projectsIn(items).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
            <input type="search" maxLength={100} aria-label="Search deadlines" placeholder="Search deadlines" value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[36px] w-full max-w-xs rounded-lg border border-hairline bg-surface px-3 text-sm text-ink" />
            <ExportCalendar items={shown} />
          </div>
          {shown.length === 0 && <p role="status" className="text-sm text-ink-2">Nothing matches these filters.</p>}
          <DeadlineSummary groups={groupByBucket(shown, today)} />
          <DeadlineList items={shown} today={today} />
          <DeadlineCalendar items={shown} today={today} />
        </>
      )}
    </div>
  );
}
