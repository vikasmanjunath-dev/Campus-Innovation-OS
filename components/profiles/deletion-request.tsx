"use client";

import { useThrowAsync } from "@/components/department/use-load";
import { formatDate } from "@/lib/format";
import * as React from "react";
import { attempt } from "@/lib/attempt";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { getMyDeletionRequestAction, setDeletionRequestAction } from "@/lib/profile/deletion";

export function DeletionRequest() {
  const [since, setSince] = React.useState<string | null | undefined>(undefined);
  const fail = useThrowAsync();
  const load = React.useCallback(() => {
    getMyDeletionRequestAction().then(setSince, fail);
  }, [fail]);
  React.useEffect(load, [load]);
  const [error, setError] = React.useState<string | null>(null);
  const withdraw = async () => {
    const result = await attempt(() => setDeletionRequestAction(false));
    setError(result.success ? null : result.error ?? "Could not withdraw your request.");
    if (result.success) load();
  };

  if (since === undefined) return null;
  return (
    <section className="space-y-2 rounded-xl border border-hairline bg-surface p-4 text-sm text-ink">
      <h2 className="font-semibold">Delete my account</h2>
      <p className="text-xs text-ink-2">
        This sends a request to your department administrator. Nothing is removed automatically; the institution decides what it must keep.
      </p>
      {since ? (
        <>
          <p role="status" className="text-xs">Requested on {formatDate(since)}.</p>
          <Button size="sm" variant="secondary" onClick={withdraw}>Withdraw request</Button>
          {error && <p role="alert" className="text-xs">{error}</p>}
        </>
      ) : (
        <ConfirmButton label="Request deletion" confirm="Send request" action={() => setDeletionRequestAction(true)} onDone={load} />
      )}
    </section>
  );
}
