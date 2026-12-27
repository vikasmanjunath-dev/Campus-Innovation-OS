import { BUCKETS, type Bucket } from "@/lib/deadlines/group";
import type { Deadline } from "@/lib/deadlines/types";

/** One count per urgency bucket. */
export function DeadlineSummary({ groups }: { groups: Record<Bucket, Deadline[]> }) {
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {BUCKETS.map((b) => (
        <div key={b.id} className="rounded-xl border border-hairline bg-surface p-3">
          <dt className="text-xs text-ink-2">{b.label}</dt>
          <dd className="text-2xl font-bold tabular-nums text-ink">{groups[b.id].length}</dd>
        </div>
      ))}
    </dl>
  );
}
