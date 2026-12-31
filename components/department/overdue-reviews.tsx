"use client";

import { useThrowAsync } from "@/components/department/use-load";
import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { listOverdueReviewsAction, type OverdueReview } from "@/lib/department/overdue";
import { OVERDUE_DAYS } from "@/lib/department/overdue-rules";

/** Nudge list for the department head; hidden when nothing is late. */
export function OverdueReviews() {
  const [rows, setRows] = React.useState<OverdueReview[] | null>(null);
  const fail = useThrowAsync();
  React.useEffect(() => {
    listOverdueReviewsAction().then(setRows, fail);
  }, [fail]);
  // Reserve the usual height while loading; the list sits above the figures.
  if (rows === null) return <Skeleton className="h-44 w-full" />;
  if (!rows.length) return null;
  return (
    <section aria-labelledby="overdue" className="rounded-xl border border-hairline bg-surface p-4">
      <h2 id="overdue" className="text-sm font-semibold text-ink">
        Reviews waiting over {OVERDUE_DAYS} days ({rows.length})
      </h2>
      <ul className="mt-2 divide-y divide-hairline text-sm text-ink">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap justify-between gap-2 py-2">
            <span className="min-w-0">{r.title} <span className="text-ink-2">· {r.mentor}</span></span>
            <span>{r.days} days</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
