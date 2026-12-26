"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { updateProjectDetailsAction } from "@/lib/project/lifecycle";
import type { Project } from "@/types";
import { attempt } from "@/lib/attempt";

export function EditDetails({ project, onSaved }: { project: Project; onSaved: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", problemStatement: "", solutionDescription: "" });
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const start = () => {
    setForm({ title: project.title, problemStatement: project.problem_statement, solutionDescription: project.solution_description });
    setError(null);
    setOpen(true);
  };
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    setBusy(true);
    const result = await attempt(() => updateProjectDetailsAction({ projectId: project.id, ...form }));
    setBusy(false);
    if (!result.success) return setError(result.error ?? "Could not save.");
    setOpen(false);
    onSaved();
  };

  return (
    <>
      <Button size="sm" variant="secondary" onClick={start}>Edit details</Button>
      {open && (
        <Modal
          open
          onClose={() => setOpen(false)}
          dismissible={!busy}
          title="Edit project details"
          footer={<Button block disabled={busy} onClick={save}>Save changes</Button>}
        >
          <div className="space-y-3">
            {error && <FormError>{error}</FormError>}
            <Field label="Title" required><Input maxLength={120} value={form.title} onChange={set("title")} /></Field>
            <Field label="Problem" required><Textarea maxLength={2000} rows={4} value={form.problemStatement} onChange={set("problemStatement")} /></Field>
            <Field label="Solution" required><Textarea maxLength={2000} rows={4} value={form.solutionDescription} onChange={set("solutionDescription")} /></Field>
          </div>
        </Modal>
      )}
    </>
  );
}
