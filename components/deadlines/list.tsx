import Link from "next/link";
import { BUCKETS, groupByBucket, relativeLabel } from "@/lib/deadlines/group";
import { formatDate } from "@/lib/format";
import type { Deadline } from "@/lib/deadlines/types";

/** Deadlines under an urgency heading; empty headings are omitted. */
export function DeadlineList({ items, today }: { items: Deadline[]; today: string }) {
  const groups = groupByBucket(items, today);
  return (
    <div className="space-y-5">
      {BUCKETS.filter((b) => groups[b.id].length > 0).map((b) => (
        <section key={b.id} aria-label={b.label} className="space-y-2">
          <h2 className="text-sm font-semibold text-ink">{b.label}</h2>
          <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
            {groups[b.id].map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-ink">{d.title}</p>
                  <Link href="/dashboard/student/projects" className="inline-block py-1 text-xs text-ink-2 underline">
                    {d.project_title}
                  </Link>
                </div>
                <p className="text-right text-xs text-ink-2">
                  <span className="block font-medium text-ink">{relativeLabel(d.due_on, today)}</span>
                  <time dateTime={d.due_on}>{formatDate(d.due_on)}</time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
