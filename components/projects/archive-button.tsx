"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { setProjectArchivedAction } from "@/lib/project/lifecycle";
import { attempt } from "@/lib/attempt";

/** Archive with a confirmation step; restoring is one click. */
export function ArchiveButton({ projectId, archived, onChanged }: { projectId: string; archived: boolean; onChanged: () => void }) {
  const [confirming, setConfirming] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const apply = async () => {
    setBusy(true);
    setError(null);
    const result = await attempt(() => setProjectArchivedAction({ projectId, archived: !archived }));
    setBusy(false);
    setConfirming(false);
    if (result.success) onChanged();
    else setError(result.error ?? "Could not update the project.");
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
      {archived && <span>This project is archived. Its history is kept.</span>}
      {confirming ? (
        <>
          <span>Archive this project?</span>
          <Button size="sm" disabled={busy} onClick={apply}>Archive</Button>
          <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
        </>
      ) : (
        <Button size="sm" variant="secondary" disabled={busy} onClick={archived ? apply : () => setConfirming(true)}>
          {archived ? "Restore project" : "Archive project"}
        </Button>
      )}
      {error && <span role="alert" className="text-ink">{error}</span>}
    </div>
  );
}
