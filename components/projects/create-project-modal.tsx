"use client";

import type { z } from "zod";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectCreationSchema, type ProjectCreationInput } from "@/lib/validation/project";
import { createProjectAction, getDepartmentMentorsAction, getMyDepartmentIdAction } from "@/lib/project/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Check, Plus, X } from "lucide-react";
import { getMyUserIdAction } from "@/lib/project/team";
import { readDraft, writeDraft, removeDraft } from "@/lib/project/draft";

interface CreateProjectModalProps {
  onSuccess?: (projectId: string) => void;
  onCancel?: () => void;
}

const PILOT_INSTITUTION_ID = "a0000000-0000-0000-0000-000000000001";
const PILOT_DEPARTMENT_ID = "b0000000-0000-0000-0000-000000000001";

const STEPS = [
  { title: "The idea", fields: ["title", "problemStatement"] as const },
  { title: "Your approach", fields: ["solutionDescription", "expectedOutcome", "technologyStack"] as const },
  { title: "Team & visibility", fields: ["visibility", "mentorId"] as const },
];

const DEFAULTS: ProjectCreationInput = {
  title: "",
  problemStatement: "",
  solutionDescription: "",
  expectedOutcome: "",
  technologyStack: ["Next.js", "PostgreSQL"],
  visibility: "institution_only",
  status: "submitted",
  departmentId: PILOT_DEPARTMENT_ID,
  institutionId: PILOT_INSTITUTION_ID,
  mentorId: "",
};

/** Mount to open; unmount (via onCancel / onSuccess) to close. */
export function CreateProjectModal({ onSuccess, onCancel }: CreateProjectModalProps) {
  const { toast } = useToast();
  const [step, setStep] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [techInput, setTechInput] = React.useState("");
  const [mentors, setMentors] = React.useState<{ id: string; display_name: string }[]>([]);
  const [saved, setSaved] = React.useState<"idle" | "saving" | "saved">("idle");

  const {
    register,
    handleSubmit,
    control,
    subscribe,
    setValue,
    trigger,
    reset,
    getValues,
    formState: { errors },
  } = useForm<z.input<typeof projectCreationSchema>, unknown, ProjectCreationInput>({
    resolver: zodResolver(projectCreationSchema),
    mode: "onTouched",
    defaultValues: DEFAULTS,
  });

  // Restore this account's draft. Without an account id nothing is read or saved.
  const owner = React.useRef<string | null>(null);
  React.useEffect(() => {
    let live = true;
    getMyUserIdAction()
      .then((id) => {
        if (!live || !id) return;
        owner.current = id;
        const draft = readDraft(id);
        // Anything typed while the account was being looked up wins over the older draft.
        const { title, problemStatement } = getValues();
        if (draft && !title && !problemStatement) reset({ ...DEFAULTS, ...draft });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [reset, getValues]);

  React.useEffect(() => {
    getMyDepartmentIdAction()
      .then((id) => (id ? getDepartmentMentorsAction(id) : []))
      .then(setMentors)
      .catch(() => setMentors([]));
  }, []);

  // Debounced autosave.
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const unsubscribe = subscribe({ formState: { values: true }, callback: () => {
      setSaved("saving");
      clearTimeout(timer);
      timer = setTimeout(() => {
        setSaved(owner.current && writeDraft(owner.current, getValues()) ? "saved" : "idle");
      }, 600);
    } });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [subscribe, getValues]);

  const stack = useWatch({ control, name: "technologyStack" }) || [];

  const addTech = () => {
    const t = techInput.trim();
    if (t && !stack.includes(t)) {
      setValue("technologyStack", [...stack, t], { shouldValidate: true, shouldDirty: true });
    }
    setTechInput("");
  };
  const removeTech = (item: string) =>
    setValue(
      "technologyStack",
      stack.filter((t) => t !== item),
      { shouldValidate: true, shouldDirty: true }
    );

  const next = async () => {
    if (await trigger([...STEPS[step]!.fields])) setStep((s) => s + 1);
  };

  const onSubmit = async (data: ProjectCreationInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await createProjectAction(data);
      if (res.success && res.projectId) {
        if (owner.current) removeDraft(owner.current);
        toast(
          data.status === "draft"
            ? { tone: "success", title: "Draft saved", description: "Submit it from the project page when ready." }
            : { tone: "success", title: "Project created", description: "It starts at the Idea stage." }
        );
        onSuccess?.(res.projectId);
      } else {
        setFormError(res.error || "We couldn't create the project. Try again.");
      }
    } catch {
      setFormError("Something went wrong on our side. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const last = step === STEPS.length - 1;
  const formId = "create-project-form";

  return (
    <Modal
      open
      onClose={() => onCancel?.()}
      dismissible={!submitting}
      title="New project"
      description={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]!.title}`}
      footer={
        <div className="space-y-3">
          <div className="min-h-[1rem] text-xs text-ink-2" aria-live="polite">
            {saved === "saving" && "Saving draft…"}
            {saved === "saved" && (
              <span className="inline-flex items-center gap-1">
                <Check aria-hidden className="h-3.5 w-3.5 text-success-ink" /> Draft saved on this device
              </span>
            )}
          </div>
          <div className="flex gap-3">
            {step > 0 ? (
              <Button variant="secondary" block onClick={() => setStep((s) => s - 1)} disabled={submitting}>
                Back
              </Button>
            ) : (
              <Button variant="secondary" block onClick={() => onCancel?.()}>
                Cancel
              </Button>
            )}
            {last ? (
              <>
                <Button
                  key="draft"
                  variant="secondary"
                  block
                  disabled={submitting}
                  onClick={() => void handleSubmit((data) => onSubmit({ ...data, status: "draft" }))()}
                >
                  Save as draft
                </Button>
                <Button key="submit" type="submit" form={formId} block loading={submitting}>
                  Create project
                </Button>
              </>
            ) : (
              <Button key="next" block onClick={next}>
                Continue
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        className="mb-5 flex gap-1.5"
      >
        {STEPS.map((s, i) => (
          <span key={s.title} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-action" : "bg-fill-3"}`} />
        ))}
      </div>

      <form
        id={formId}
        onSubmit={(e) => {
          // Enter on a middle step advances instead of submitting early.
          if (!last) {
            e.preventDefault();
            void next();
            return;
          }
          void handleSubmit(onSubmit)(e);
        }}
        noValidate
        className="space-y-5"
      >
        {formError && <FormError>{formError}</FormError>}

        {step === 0 && (
          <>
            <Field label="Project title" required error={errors.title?.message}>
              <Input maxLength={120} {...register("title")} placeholder="e.g. AeroMesh drone telemetry network" data-autofocus />
            </Field>
            <Field
              label="Problem you are solving"
              required
              hint="At least 20 characters. Who has this problem, and why does it matter?"
              error={errors.problemStatement?.message}
            >
              <Textarea maxLength={2000} rows={5} {...register("problemStatement")} />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Your solution" required error={errors.solutionDescription?.message}>
              <Textarea maxLength={2000} rows={4} {...register("solutionDescription")} />
            </Field>
            <Field label="Expected outcome" hint="What will exist when you are done?" error={errors.expectedOutcome?.message}>
              <Input maxLength={1000} {...register("expectedOutcome")} />
            </Field>
            <div className="space-y-2">
              <Field label="Tech stack" hint="Press Enter to add" error={errors.technologyStack?.message as string | undefined}>
                <Input maxLength={40}
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      addTech();
                    }
                  }}
                  placeholder="e.g. LoRaWAN, PyTorch"
                />
              </Field>
              <div className="flex flex-wrap items-center gap-2">
                {stack.map((tech) => (
                  <span key={tech} className="inline-flex items-center gap-1 rounded-full bg-fill-2 py-1 pl-3 pr-1 text-sm text-ink">
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTech(tech)}
                      aria-label={`Remove ${tech}`}
                      className="grid h-6 w-6 place-items-center rounded-full text-ink-2 hover:bg-fill-3 hover:text-ink"
                    >
                      <X aria-hidden className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
                <Button type="button" variant="tertiary" size="sm" chevron={false} onClick={addTech} className="gap-1">
                  <Plus aria-hidden className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Who can see this project" error={errors.visibility?.message}>
              <Select {...register("visibility")}>
                <option value="private">Private: team and mentor only</option>
                <option value="institution_only">Institution only</option>
                <option value="public">Public once validated</option>
              </Select>
            </Field>
            <Field label="Faculty mentor" error={errors.mentorId?.message}>
              <Select {...register("mentorId")}>
                <option value="">Choose a mentor</option>
              {mentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.display_name}
                </option>
              ))}
              </Select>
            </Field>
            <p className="rounded-xl bg-fill p-4 text-sm text-ink-2">
              Your project starts at <span className="font-medium text-ink">Idea</span>. To reach Prototype you will
              submit evidence for your mentor to review.
            </p>
          </>
        )}
      </form>
    </Modal>
  );
}
