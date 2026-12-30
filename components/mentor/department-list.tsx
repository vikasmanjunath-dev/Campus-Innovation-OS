"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { attempt } from "@/lib/attempt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { deleteDepartmentAction, renameDepartmentAction, type DepartmentRow } from "@/lib/admin/actions";

function Row({ department }: { department: DepartmentRow }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(department.name);
  const [code, setCode] = React.useState(department.code);
  const [error, setError] = React.useState<string | null>(null);

  const [busy, setBusy] = React.useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await attempt(() => renameDepartmentAction({ id: department.id, name, code }));
    setBusy(false);
    if (!result.success) return setError(result.error ?? "Could not save.");
    setError(null);
    setEditing(false);
    router.refresh();
  };

  if (!editing) {
    return (
      <li className="flex items-center justify-between gap-2 py-2 text-sm text-ink">
        <span className="min-w-0">{department.name} <span className="text-ink-2">({department.code})</span></span>
        <span className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)} aria-label={`Rename ${department.name}`}>Rename</Button>
          <ConfirmButton label="Delete" confirm="Delete department" action={() => deleteDepartmentAction(department.id)} onDone={() => router.refresh()} />
        </span>
      </li>
    );
  }
  return (
    <li className="py-2">
      <form onSubmit={save} className="flex flex-wrap items-center gap-2">
        <Input maxLength={120} aria-label="Department name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input maxLength={10} aria-label="Department code" value={code} onChange={(e) => setCode(e.target.value)} />
        <Button size="sm" type="submit" loading={busy}>Save</Button>
        <Button size="sm" type="button" variant="secondary" onClick={() => {
            // Cancel discards what was typed, so the next edit starts from the saved values.
            setName(department.name);
            setCode(department.code);
            setError(null);
            setEditing(false);
          }}>Cancel</Button>
        {error && <span role="alert" className="w-full text-xs text-ink">{error}</span>}
      </form>
    </li>
  );
}

export function DepartmentList({ departments }: { departments: DepartmentRow[] }) {
  return (
    <ul aria-label="Departments" className="divide-y divide-hairline rounded-xl border border-hairline bg-surface px-4">
      {departments.map((d) => (
        <Row key={d.id} department={d} />
      ))}
    </ul>
  );
}
