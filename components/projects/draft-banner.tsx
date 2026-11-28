"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { submitDraftAction } from "@/lib/project/lifecycle";
import { attempt } from "@/lib/attempt";

export function DraftBanner({ projectId, onSubmitted }: { projectId: string; onSubmitted: () => void }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    const result = await attempt(() => submitDraftAction(projectId));
    setBusy(false);
    if (result.success) onSubmitted();
    else setError(result.error ?? "Could not submit.");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-fill p-3 text-sm text-ink">
      <span>This project is a draft. Submit it before requesting a stage.</span>
      <Button size="sm" disabled={busy} onClick={submit}>Submit project</Button>
      {error && <span role="alert" className="w-full text-xs">{error}</span>}
    </div>
  );
}
