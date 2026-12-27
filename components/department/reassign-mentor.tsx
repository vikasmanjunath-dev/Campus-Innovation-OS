"use client";

import * as React from "react";
import { attempt } from "@/lib/attempt";
import { reassignMentorAction } from "@/lib/department/actions";

/** Picks a new mentor for one project; the database checks eligibility. */
export function ReassignMentor({ projectId, title, current, mentors }: { projectId: string; title: string; current: string; mentors: { id: string; display_name: string }[] }) {
  const [name, setName] = React.useState(current);
  const [error, setError] = React.useState<string | null>(null);

  const [busy, setBusy] = React.useState(false);
  const change = async (mentorId: string) => {
    setBusy(true);
    const result = await attempt(() => reassignMentorAction({ projectId, mentorId }));
    setBusy(false);
    setError(result.success ? null : result.error ?? "Could not reassign.");
    if (result.success) setName(mentors.find((m) => m.id === mentorId)?.display_name ?? name);
  };

  return (
    <div className="space-y-1">
      <span className="block">{name}</span>
      <select aria-label={`Change mentor of ${title}`} value="" disabled={busy} onChange={(e) => e.target.value && change(e.target.value)} className="rounded-lg border border-hairline bg-surface px-2 py-1 h-6 text-xs text-ink">
        <option value="">Change…</option>
        {mentors.filter((m) => m.display_name !== name).map((m) => (
          <option key={m.id} value={m.id}>{m.display_name}</option>
        ))}
      </select>
      {error && <span role="alert" className="block text-xs text-ink">{error}</span>}
    </div>
  );
}
