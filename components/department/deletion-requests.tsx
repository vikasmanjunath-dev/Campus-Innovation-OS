"use client";

import { useThrowAsync } from "@/components/department/use-load";
import { formatDate } from "@/lib/format";
import * as React from "react";
import { listDeletionRequestsAction } from "@/lib/profile/deletion";

/** Account deletion requests awaiting a manual decision. */
export function DeletionRequests() {
  const [rows, setRows] = React.useState<{ name: string; created_at: string }[]>([]);
  const fail = useThrowAsync();
  React.useEffect(() => {
    listDeletionRequestsAction().then(setRows, fail);
  }, [fail]);
  if (!rows.length) return null;
  return (
    <section aria-labelledby="del-req" className="rounded-xl border border-hairline bg-surface p-4">
      <h2 id="del-req" className="text-sm font-semibold text-ink">Account deletion requests ({rows.length})</h2>
      <p className="text-xs text-ink-2">Handle these under your retention rules; see the runbook.</p>
      <ul className="mt-2 divide-y divide-hairline text-sm text-ink">
        {rows.map((r) => (
          <li key={`${r.name}-${r.created_at}`} className="py-1.5">{r.name} <span className="text-ink-2">· {formatDate(r.created_at)}</span></li>
        ))}
      </ul>
    </section>
  );
}
