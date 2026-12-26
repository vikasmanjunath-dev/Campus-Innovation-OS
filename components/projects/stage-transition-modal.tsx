"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  stageTransitionRequestSchema,
  getNextStage,
  STAGE_META,
  type StageTransitionRequestInput,
} from "@/lib/validation/project";
import { requestStageTransitionAction } from "@/lib/project/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { getStageRequirementsAction } from "@/lib/department/requirements";
import { uploadEvidence, removeEvidence, evidencePath } from "@/lib/evidence-upload";
import { FileDrop, validateEvidence, type EvidenceMime } from "@/components/ui/file-drop";
import { StageBadge } from "@/components/ui/stage-badge";
import { useToast } from "@/components/ui/toast";
import { LifecycleStage } from "@/types";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

interface StageTransitionModalProps {
  projectId: string;
  currentStage: LifecycleStage;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/** Mount to open; unmount (via onCancel / onSuccess) to close. */
export function StageTransitionModal({ projectId, currentStage, onSuccess, onCancel }: StageTransitionModalProps) {
  const nextStage = getNextStage(currentStage);
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const picked = React.useRef<File | null>(null);
  const [file, setFile] = React.useState<{ name: string; size: number } | null>(null);
  const close = () => onCancel?.();

  const {
    register,
    handleSubmit,
    setValue,
    resetField,
    formState: { errors },
  } = useForm<StageTransitionRequestInput>({
    resolver: zodResolver(stageTransitionRequestSchema),
    mode: "onTouched",
    defaultValues: {
      projectId,
      fromStage: currentStage,
      toStage: nextStage || "idea",
      progressDescription: "",
      studentNotes: "",
    },
  });

  const [custom, setCustom] = React.useState<string>();
  React.useEffect(() => {
    if (!nextStage || nextStage === "idea") return;
    getStageRequirementsAction(projectId).then((r) => setCustom(r[nextStage])).catch(() => setCustom("Could not load your department's extra requirements for this stage."));
  }, [projectId, nextStage]);

  if (!nextStage) {
    return (
      <Modal
        open
        onClose={close}
        size="sm"
        title="Final stage reached"
        description="This project has already reached the highest milestone, Launched."
        footer={
          <Button block onClick={close}>
            Done
          </Button>
        }
      >
        <div className="grid place-items-center py-4">
          <CheckCircle2 aria-hidden className="h-10 w-10 text-success-ink" strokeWidth={1.5} />
        </div>
      </Modal>
    );
  }

  const pick = (f: File) => {
    const problem = validateEvidence(f);
    if (problem) {
      setFileError(problem);
      return;
    }
    setFileError(null);
    picked.current = f;
    setFile({ name: f.name, size: f.size });
    const opts = { shouldValidate: true };
    setValue("evidenceFileName", f.name, opts);
    setValue("evidenceMimeType", f.type as EvidenceMime, opts);
    setValue("evidenceFileSize", f.size, opts);
    setValue("evidenceStoragePath", evidencePath(`projects/${projectId}`, f.name), opts);
  };

  const clear = () => {
    picked.current = null;
    setFile(null);
    resetField("evidenceFileName");
    resetField("evidenceMimeType");
    resetField("evidenceFileSize");
    resetField("evidenceStoragePath");
  };

  const onSubmit = async (data: StageTransitionRequestInput) => {
    setSubmitting(true);
    setFormError(null);
    let uploaded: string[] = [];
    try {
      const evidenceStoragePath = picked.current
        ? await uploadEvidence(picked.current, `projects/${projectId}`)
        : data.evidenceStoragePath;
      if (picked.current && evidenceStoragePath) uploaded = [evidenceStoragePath];
      const res = await requestStageTransitionAction({ ...data, evidenceStoragePath });
      if (res.success) {
        toast({
          tone: "success",
          title: "Request sent to your mentor",
          description: `They will review your evidence for ${STAGE_META[nextStage].label}.`,
        });
        onSuccess?.();
      } else {
        await removeEvidence(uploaded);
        setFormError(res.error || "We couldn't submit the request. Try again.");
      }
    } catch (e) {
      await removeEvidence(uploaded);
      setFormError(e instanceof Error && e.message ? e.message : "Something went wrong on our side. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const formId = "stage-transition-form";

  return (
    <Modal
      open
      onClose={close}
      dismissible={!submitting}
      title="Request stage transition"
      description="Share your progress and proof so your mentor can approve the next stage."
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" block onClick={close} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} block loading={submitting}>
            Send request
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
        {formError && <FormError>{formError}</FormError>}

        <div className="flex items-center justify-between gap-3 rounded-xl bg-fill p-4">
          <div className="space-y-1.5">
            <span className="eyebrow">Current</span>
            <div>
              <StageBadge stage={currentStage} />
            </div>
          </div>
          <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-ink-2" />
          <div className="space-y-1.5 text-right">
            <span className="eyebrow">Next</span>
            <div>
              <StageBadge stage={nextStage} />
            </div>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl bg-fill-2 p-4">
          <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-link" strokeWidth={1.75} />
          <div className="space-y-0.5 text-sm">
            <p className="font-medium text-ink">What counts as proof for {STAGE_META[nextStage].label}</p>
            <p className="text-ink-2">{custom || STAGE_META[nextStage].evidenceRequirement}</p>
          </div>
        </div>

        <Field
          label="What you achieved"
          required
          hint="At least 20 characters. Mention milestones, benchmarks or test results."
          error={errors.progressDescription?.message}
        >
          <Textarea maxLength={2000} rows={4} {...register("progressDescription")} />
        </Field>

        <Field label="Note for your mentor" hint="Optional">
          <Input maxLength={1000} {...register("studentNotes")} placeholder="e.g. Demo hardware is in Lab 304" />
        </Field>

        <FileDrop
          label="Supporting evidence"
          file={file}
          onPick={pick}
          onClear={clear}
          error={fileError ?? errors.evidenceFileName?.message}
          disabled={submitting}
        />
      </form>
    </Modal>
  );
}
