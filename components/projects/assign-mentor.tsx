"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { assignMentorAction, getDepartmentMentorsAction } from "@/lib/project/actions";
import { attempt } from "@/lib/attempt";

/** Lets the team pick a mentor while the project has none; later changes need a department admin. */
export function AssignMentor({ projectId, departmentId, onAssigned }: { projectId: string; departmentId: string; onAssigned?: () => void }) {
  const router = useRouter();
  const [loaded, setMentors] = React.useState<{ id: string; display_name: string }[] | null>(null);
  const mentors = loaded ?? [];
  const [mentorId, setMentorId] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    getDepartmentMentorsAction(departmentId).then(setMentors, () => setError("Could not load the mentor list. Refresh to try again."));
  }, [departmentId]);

  const assign = async () => {
    setBusy(true);
    setError(null);
    const result = await attempt(() => assignMentorAction({ projectId, mentorId }));
    setBusy(false);
    if (!result.success) return setError(result.error ?? "Could not assign the mentor.");
    router.refresh();
    onAssigned?.();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label htmlFor="assign-mentor" className="font-semibold text-ink">Assign a faculty mentor</label>
      <select
        id="assign-mentor"
        value={mentorId}
        onChange={(e) => setMentorId(e.target.value)}
        className="rounded-lg border border-hairline bg-surface px-2 py-1.5 h-8 text-ink"
      >
        <option value="">Choose…</option>
        {mentors.map((m) => (
          <option key={m.id} value={m.id}>{m.display_name}</option>
        ))}
      </select>
      <Button size="sm" disabled={!mentorId || busy} onClick={assign}>Assign</Button>
      {loaded?.length === 0 && <span className="text-ink-2">No approved mentors yet.</span>}
      {error && <span role="alert" className="text-ink">{error}</span>}
    </div>
  );
}
