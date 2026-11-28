"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CollaborationApplication } from "@/types";

/** Applications waiting on the current student's decision. */
export function ApplicationsInbox({
  applications,
  onDecide,
}: {
  applications: CollaborationApplication[];
  onDecide: (id: string, decision: "accepted" | "rejected") => Promise<void>;
}) {
  const [busy, setBusy] = React.useState<string | null>(null);
  if (!applications.length) return null;

  const decide = async (id: string, decision: "accepted" | "rejected") => {
    setBusy(id);
    try {
      await onDecide(id, decision);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Applications to review ({applications.length})</CardTitle>
        <CardDescription>Accepting adds the student to your project team.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {applications.map((a) => (
          <div key={a.id} className="flex flex-col gap-3 rounded-xl border border-hairline p-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-ink">
                {a.applicant?.display_name ?? "Student"}
                <span className="font-normal text-ink-2"> for {a.opportunity?.title ?? "your opportunity"}</span>
              </p>
              <p className="break-words text-xs text-ink-2">{a.statement}</p>
              {!!a.applicant?.skills?.length && <p className="text-xs text-ink-2">Skills: {a.applicant.skills.join(", ")}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="secondary" disabled={busy === a.id} onClick={() => decide(a.id, "rejected")}>
                Reject
              </Button>
              <Button size="sm" disabled={busy === a.id} onClick={() => decide(a.id, "accepted")}>
                Accept
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
