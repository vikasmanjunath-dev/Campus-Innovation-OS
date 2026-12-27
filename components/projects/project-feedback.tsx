"use client";

import { useThrowAsync } from "@/components/department/use-load";
import { formatDate } from "@/lib/format";
import * as React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { addProjectFeedbackAction, getProjectFeedbackAction, type FeedbackItem } from "@/lib/project/lifecycle";
import { attempt } from "@/lib/attempt";

/** General mentor feedback; `canWrite` shows the form (the database still decides who may post). */
export function ProjectFeedback({ projectId, canWrite = false }: { projectId: string; canWrite?: boolean }) {
  const [items, setItems] = React.useState<FeedbackItem[]>([]);
  const [body, setBody] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fail = useThrowAsync();
  React.useEffect(() => {
    getProjectFeedbackAction(projectId).then(setItems, fail);
  }, [projectId, fail]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await attempt(() => addProjectFeedbackAction({ projectId, body }));
    if (result.success) {
      setBody("");
      setItems(await getProjectFeedbackAction(projectId));
    } else setError(result.error ?? "Could not save feedback.");
    setBusy(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Mentor feedback</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {canWrite && (
          <form onSubmit={submit} className="space-y-2">
            <textarea
              aria-label="Feedback for the team"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              maxLength={2000}
              className="w-full rounded-lg border border-hairline bg-surface p-2 text-sm text-ink"
              placeholder="Advice for the team…"
            />
            {error && <p role="alert" className="text-xs text-ink">{error}</p>}
            <Button type="submit" size="sm" disabled={busy || !body.trim()}>Post feedback</Button>
          </form>
        )}
        {items.length === 0 && <p className="text-xs text-ink-2">No general feedback yet.</p>}
        {items.map((f) => (
          <div key={f.id} className="rounded-lg border border-hairline p-3 text-xs">
            <p className="whitespace-pre-wrap break-words text-ink">{f.body}</p>
            <p className="mt-1 text-ink-2">{f.author_name} · {formatDate(f.created_at)}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
