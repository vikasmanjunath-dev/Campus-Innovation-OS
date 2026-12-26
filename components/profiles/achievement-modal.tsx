"use client";

import { isoDay } from "@/lib/format";
import type { z } from "zod";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { achievementSubmissionSchema, type AchievementSubmissionInput } from "@/lib/validation/profile";
import { submitAchievementAction } from "@/lib/profile/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { uploadEvidence, removeEvidence, evidencePath } from "@/lib/evidence-upload";
import { FileDrop, validateEvidence, type EvidenceMime } from "@/components/ui/file-drop";
import { ExtraEvidence } from "@/components/profiles/extra-evidence";
import { useToast } from "@/components/ui/toast";

interface AchievementModalProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

/** Mount to open; unmount (via onCancel / onSuccess) to close. */
export function AchievementModal({ onSuccess, onCancel }: AchievementModalProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const picked = React.useRef<File | null>(null);
  const [file, setFile] = React.useState<{ name: string; size: number } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    resetField,
    formState: { errors },
  } = useForm<z.input<typeof achievementSubmissionSchema>, unknown, AchievementSubmissionInput>({
    resolver: zodResolver(achievementSubmissionSchema),
    mode: "onTouched",
    defaultValues: {
      title: "",
      achievementType: "hackathon",
      achievedOn: isoDay(new Date()),
      description: "",
      visibility: "private",
    },
  });

  const [extra, setExtra] = React.useState<File[]>([]);
  const addExtra = (f: File) => {
    const problem = validateEvidence(f);
    setFileError(problem);
    if (!problem) setExtra((all) => [...all, f]);
  };

  const pick = (f: File) => {
    const problem = validateEvidence(f);
    if (problem) {
      setFileError(problem);
      return;
    }
    setFileError(null);
    picked.current = f;
    setFile({ name: f.name, size: f.size });
    setValue("evidenceFileName", f.name);
    setValue("evidenceMimeType", f.type as EvidenceMime);
    setValue("evidenceFileSize", f.size);
    setValue("evidenceStoragePath", evidencePath("achievements", f.name));
  };

  const clear = () => {
    picked.current = null;
    setFile(null);
    resetField("evidenceFileName");
    resetField("evidenceMimeType");
    resetField("evidenceFileSize");
    resetField("evidenceStoragePath");
  };

  const onSubmit = async (data: AchievementSubmissionInput) => {
    setSubmitting(true);
    setFormError(null);
    const uploaded: string[] = [];
    const upload = async (f: File) => {
      const path = await uploadEvidence(f, "achievements");
      uploaded.push(path);
      return path;
    };
    try {
      const evidenceStoragePath = picked.current
        ? await upload(picked.current)
        : data.evidenceStoragePath;
      // One at a time: if one fails, everything already stored is known and can be removed.
      const extraEvidence = [];
      for (const f of extra) {
        extraEvidence.push({ name: f.name, mimeType: f.type as EvidenceMime, size: f.size, path: await upload(f) });
      }
      const res = await submitAchievementAction({ ...data, evidenceStoragePath, extraEvidence });
      if (res.success) {
        toast({
          tone: "success",
          title: "Sent for verification",
          description: "Faculty will review it. You will be notified of the decision.",
        });
        onSuccess?.();
      } else {
        await removeEvidence(uploaded);
        setFormError(res.error || "We couldn't submit the achievement. Try again.");
      }
    } catch (e) {
      await removeEvidence(uploaded);
      setFormError(e instanceof Error && e.message ? e.message : "Something went wrong on our side. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const formId = "achievement-form";

  return (
    <Modal
      open
      onClose={() => onCancel?.()}
      dismissible={!submitting}
      title="Submit an achievement"
      description="Faculty verify each one against your evidence before it counts."
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" block onClick={() => onCancel?.()} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} block loading={submitting}>
            Submit for verification
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
        {formError && <FormError>{formError}</FormError>}

        <Field label="Title" required error={errors.title?.message}>
          <Input maxLength={120} {...register("title")} placeholder="e.g. Smart India Hackathon 2025 finalist" data-autofocus />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Category" error={errors.achievementType?.message}>
            <Select {...register("achievementType")}>
              <option value="hackathon">Hackathon / Ideathon</option>
              <option value="competition">Technical competition</option>
              <option value="research_paper">Research publication</option>
              <option value="open_source">Open source contribution</option>
              <option value="certification">Industry certification</option>
              <option value="patent">Patent / IP filing</option>
              <option value="other">Other distinction</option>
            </Select>
          </Field>
          <Field label="Date achieved" required error={errors.achievedOn?.message}>
            <Input type="date" max={isoDay(new Date())} {...register("achievedOn")} />
          </Field>
        </div>

        <Field label="Description" required error={errors.description?.message} hint="Your role, the problem, and the outcome.">
          <Textarea maxLength={1000} rows={4} {...register("description")} />
        </Field>

        <FileDrop
          label="Evidence"
          hint="Certificate, acceptance letter or score sheet · PDF, PNG, JPEG or WebP · up to 10 MB"
          file={file}
          onPick={pick}
          onClear={clear}
          error={fileError}
          disabled={submitting}
        />

        {file && (
          <ExtraEvidence
            files={extra}
            onAdd={addExtra}
            onRemove={(i) => setExtra((all) => all.filter((_, j) => j !== i))}
            disabled={submitting}
          />
        )}

        <Field label="Who can see it" error={errors.visibility?.message}>
          <Select {...register("visibility")}>
            <option value="private">Private: only mentors see the evidence</option>
            <option value="institution_only">Institution only</option>
            <option value="public">Public on your profile once verified</option>
          </Select>
        </Field>

        <p className="rounded-xl bg-fill p-4 text-sm text-ink-2">
          Unreviewed claims show as <span className="font-medium text-ink">In review</span> and stay separate from
          verified outcomes.
        </p>
      </form>
    </Modal>
  );
}
