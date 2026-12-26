"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { resubmitAchievementAction, withdrawAchievementAction } from "@/lib/profile/lifecycle";
import { attempt } from "@/lib/attempt";

/** Withdraw while pending; revise and resubmit a draft or one sent back. */
export function AchievementActions({ id, status, description, onChanged }: { id: string; status: string; description: string; onChanged: () => void }) {
  const [editing, setEditing] = React.useState(false);
  const [text, setText] = React.useState(description);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  if (status === "submitted") {
    return (
      <div className="mt-3">
        <ConfirmButton label="Withdraw" confirm="Withdraw it" action={() => withdrawAchievementAction(id)} onDone={onChanged} />
      </div>
    );
  }
  if (status !== "draft" && status !== "changes_requested") return null;

  const resubmit = async () => {
    setBusy(true);
    const result = await attempt(() => resubmitAchievementAction({ id, description: text }));
    setBusy(false);
    if (!result.success) return setError(result.error ?? "Could not resubmit.");
    setEditing(false);
    onChanged();
  };

  return (
    <div className="mt-3 space-y-2">
      {editing ? (
        <>
          <Textarea maxLength={1000} aria-label="Revised description" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex gap-2">
            <Button size="sm" disabled={busy} onClick={resubmit}>Send for review</Button>
            <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </>
      ) : (
        <Button size="sm" variant="secondary" onClick={() => { setText(description); setError(null); setEditing(true); }}>
          Revise and resubmit
        </Button>
      )}
      {error && <p role="alert" className="text-xs text-ink">{error}</p>}
    </div>
  );
}
