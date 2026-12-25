"use client";

import * as React from "react";
import { getAchievementQueueAction, decideAchievementAction, type PendingAchievement } from "@/lib/mentor/achievements";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Field, FormError } from "@/components/ui/field";
import { WaitingBadge } from "@/components/mentor/waiting-badge";

type Decision = "verified" | "changes_requested" | "rejected";

function Item({ item, onDone }: { item: PendingAchievement; onDone: (message: string) => void }) {
  const [feedback, setFeedback] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const decide = async (decision: Decision) => {
    setBusy(true);
    setError(null);
    try {
      const res = await decideAchievementAction({ achievementId: item.id, decision, feedback: feedback.trim() });
      if (res.success) onDone(`${item.title}: ${decision.replace("_", " ")}.`);
      else setError(res.error || "Could not record the decision.");
    } catch {
      setError("Could not record the decision.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{item.title}</CardTitle>
        <CardDescription>
          {item.student_name} · {item.achievement_type.replace("_", " ")} · {item.achieved_on}
        </CardDescription>
        <div>
          <WaitingBadge since={item.submitted_at} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-ink">{item.description}</p>
        <ul className="text-sm text-ink-2">
          {item.files.length === 0 && <li>No evidence file attached.</li>}
          {item.files.map((f) => (
            <li key={f.name}>
              {f.url ? (
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-link underline">
                  {f.name}
                </a>
              ) : (
                f.name
              )}
            </li>
          ))}
        </ul>
        {error && <FormError>{error}</FormError>}
        <Field label="Feedback for the student" required hint="At least 5 characters.">
          <Textarea maxLength={1000} rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="destructive" disabled={busy} onClick={() => decide("rejected")}>
            Reject
          </Button>
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => decide("changes_requested")}>
            Request changes
          </Button>
          <Button size="sm" disabled={busy} onClick={() => decide("verified")}>
            Verify
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AchievementReviewList() {
  const [items, setItems] = React.useState<PendingAchievement[] | null>(null);
  const [message, setMessage] = React.useState("");

  const load = React.useCallback(() => {
    getAchievementQueueAction()
      .then(setItems)
      .catch(() => {
        setItems([]);
        setMessage("Could not load achievements. Refresh to try again.");
      });
  }, []);
  React.useEffect(load, [load]);

  return (
    <section aria-labelledby="ach-review" className="space-y-4">
      <h2 id="ach-review" className="text-xl font-bold text-ink">
        Achievements awaiting verification{items ? ` (${items.length})` : ""}
      </h2>
      <p role="status" className="text-sm text-ink-2">
        {message}
      </p>
      {items?.length === 0 && <p className="text-sm text-ink-2">Nothing to verify.</p>}
      {items?.map((item) => (
        <Item
          key={item.id}
          item={item}
          onDone={(m) => {
            setMessage(m);
            load();
          }}
        />
      ))}
    </section>
  );
}
