"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { attempt } from "@/lib/attempt";
import { addMilestoneAction, getMilestonesAction, setMilestoneDoneAction, type Milestone } from "@/lib/project/milestones";

export function Milestones({ projectId, readOnly = false }: { projectId: string; readOnly?: boolean }) {
  const [items, setItems] = React.useState<Milestone[]>([]);
  const [title, setTitle] = React.useState("");
  const [dueOn, setDueOn] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const [adding, setAdding] = React.useState(false);
  const [loadFailed, setLoadFailed] = React.useState(false);

  const load = React.useCallback(() => {
    getMilestonesAction(projectId).then(
      (list) => {
        setItems(list);
        setLoadFailed(false);
      },
      () => setLoadFailed(true)
    );
  }, [projectId]);
  React.useEffect(load, [load]);

  const run = async (action: () => Promise<{ success: boolean; error?: string }>) => {
    const result = await attempt(action);
    setError(result.success ? null : result.error ?? "Could not save.");
    load();
    return result.success;
  };

  // Tick at once; reloading afterwards undoes it if the save failed.
  const toggle = (milestoneId: string, done: boolean) => {
    setItems((all) => all.map((m) => (m.id === milestoneId ? { ...m, done_at: done ? new Date().toISOString() : null } : m)));
    run(() => setMilestoneDoneAction({ projectId, milestoneId, done }));
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    if (await run(() => addMilestoneAction({ projectId, title, dueOn }))) {
      setTitle("");
      setDueOn("");
    }
    setAdding(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Milestones{items.length > 0 && ` (${items.filter((m) => m.done_at).length}/${items.length})`}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loadFailed && <p role="alert" className="text-xs text-ink">Could not load milestones. Reload the page to try again.</p>}
        {!loadFailed && items.length === 0 && <p className="text-xs text-ink-2">No milestones yet.</p>}
        <ul className="space-y-1.5">
          {items.map((m) => (
            <li key={m.id}>
              <label className="flex min-h-[24px] items-start gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  className="mt-1"
                  disabled={readOnly}
                  checked={!!m.done_at}
                  onChange={(e) => toggle(m.id, e.target.checked)}
                />
                <span className="min-w-0 break-words">
                  <span className={m.done_at ? "text-ink-2 line-through" : ""}>{m.title}</span>
                  {m.due_on && <span className="block text-xs text-ink-2">Due {m.due_on}</span>}
                </span>
              </label>
            </li>
          ))}
        </ul>
        {!readOnly && <form onSubmit={add} className="space-y-2">
          <Input maxLength={120} aria-label="New milestone" placeholder="New milestone" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="flex gap-2">
            <Input aria-label="Due date" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
            <Button type="submit" size="sm" disabled={adding || !title.trim()}>Add</Button>
          </div>
          {error && <p role="alert" className="text-xs text-ink">{error}</p>}
        </form>}
      </CardContent>
    </Card>
  );
}
