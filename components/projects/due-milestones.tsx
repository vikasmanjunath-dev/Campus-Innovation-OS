"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDueMilestonesAction, type DueMilestone } from "@/lib/project/milestones";
import { formatDate } from "@/lib/format";

/** Today as YYYY-MM-DD in India, to compare with a date-only due_on. */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** Dated milestones that are still open. Renders nothing when there are none. */
export function DueMilestones() {
  const [items, setItems] = React.useState<DueMilestone[]>([]);
  React.useEffect(() => {
    // A failed load hides the card; the milestones are still on each project.
    getDueMilestonesAction().then(setItems).catch(() => {});
  }, []);
  if (items.length === 0) return null;
  const now = today();
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold text-ink">Milestones due</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-hairline">
          {items.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <Link href={`/dashboard/student/projects/${m.project_id}`} className="min-h-[24px] min-w-0 text-ink hover:text-link">
                <span className="font-semibold">{m.title}</span> <span className="text-ink-2">· {m.project_title}</span>
              </Link>
              <span className={m.due_on < now ? "text-xs font-semibold text-danger-ink" : "text-xs text-ink-2"}>
                {m.due_on < now ? "Overdue · " : "Due "}
                {formatDate(m.due_on)}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
