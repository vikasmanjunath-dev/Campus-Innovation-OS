"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { attempt } from "@/lib/attempt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createDepartmentAction } from "@/lib/admin/actions";

export function AddDepartment() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [message, setMessage] = React.useState<string | null>(null);

  const [busy, setBusy] = React.useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await attempt(() => createDepartmentAction({ name, code }));
    setBusy(false);
    setMessage(result.success ? "Department added." : result.error ?? "Could not add the department.");
    if (result.success) {
      setName("");
      setCode("");
      router.refresh();
    }
  };

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        <span>Add Department</span>
      </Button>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <Input maxLength={120} aria-label="Department name" placeholder="Department name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input maxLength={10} aria-label="Department code" placeholder="Code, e.g. ECE" value={code} onChange={(e) => setCode(e.target.value)} />
      <Button size="sm" type="submit" loading={busy}>Save</Button>
      <Button size="sm" type="button" variant="secondary" onClick={() => setOpen(false)}>Close</Button>
      {message && <span role="status" className="text-xs text-ink-2">{message}</span>}
    </form>
  );
}
