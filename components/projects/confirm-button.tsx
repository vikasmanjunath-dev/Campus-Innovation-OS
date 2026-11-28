"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { attempt } from "@/lib/attempt";

/** A destructive action behind a second click; shows the action's error in place. */
export function ConfirmButton({
  label,
  confirm = "Confirm",
  action,
  onDone,
}: {
  label: string;
  confirm?: string;
  action: () => Promise<{ success: boolean; error?: string }>;
  onDone: () => void;
}) {
  const [asking, setAsking] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    const result = await attempt(action);
    setBusy(false);
    setAsking(false);
    if (result.success) onDone();
    else setError(result.error ?? "Could not do that.");
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-xs">
      {asking ? (
        <>
          <Button size="sm" disabled={busy} onClick={run}>{confirm}</Button>
          <Button size="sm" variant="secondary" onClick={() => setAsking(false)}>Keep</Button>
        </>
      ) : (
        <Button size="sm" variant="secondary" onClick={() => { setError(null); setAsking(true); }}>{label}</Button>
      )}
      {error && <span role="alert" className="text-ink">{error}</span>}
    </span>
  );
}
