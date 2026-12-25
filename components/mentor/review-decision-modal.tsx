"use client";

import * as React from "react";
import { ReviewQueueItem, decideStageTransitionAction } from "@/lib/mentor/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, FormError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { StageBadge } from "@/components/ui/stage-badge";
import { ArrowRight, ExternalLink, FileText, Award } from "lucide-react";

type Decision = "approved" | "changes_requested" | "rejected";

interface ReviewDecisionModalProps {
  request: ReviewQueueItem;
  onCancel: () => void;
  onSuccess: (decision: string) => void;
}

/** Mount to open; unmount (via onCancel / onSuccess) to close. */
export function ReviewDecisionModal({ request, onCancel, onSuccess }: ReviewDecisionModalProps) {
  const [feedback, setFeedback] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [pending, setPending] = React.useState<Decision | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const tooShort = feedback.trim().length < 10;
  const fieldError = touched && tooShort ? "Write at least 10 characters so the team knows what to do next." : undefined;

  const decide = async (decision: Decision) => {
    setTouched(true);
    if (tooShort) return;
    setPending(decision);
    setError(null);
    try {
      const result = await decideStageTransitionAction({
        requestId: request.id,
        decision,
        feedback: feedback.trim(),
      });
      if (!result.success) {
        setError(result.error || "We couldn't record the decision. Try again.");
        return;
      }
      onSuccess(decision);
    } catch {
      setError("Something went wrong on our side. Try again in a moment.");
    } finally {
      setPending(null);
    }
  };

  const busy = pending !== null;
  const narrative = request.progress_description || request.student_notes;

  return (
    <Modal
      open
      onClose={onCancel}
      dismissible={!busy}
      size="lg"
      title={request.project_title}
      description={`${request.student_name} · team of ${request.team_size} · ${request.department_name}`}
      footer={
        request.can_decide === false ? (
          <p className="text-sm text-ink-2">Only the assigned mentor can decide this request. You can read it and its evidence.</p>
        ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button variant="destructive" disabled={busy} loading={pending === "rejected"} onClick={() => decide("rejected")}>
            Reject
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            loading={pending === "changes_requested"}
            onClick={() => decide("changes_requested")}
          >
            Request changes
          </Button>
          <Button disabled={busy} loading={pending === "approved"} onClick={() => decide("approved")}>
            Approve
          </Button>
        </div>
        )
      }
    >
      <div className="space-y-5">
        {error && <FormError>{error}</FormError>}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-fill p-4">
          <div className="flex items-center gap-3">
            <StageBadge stage={request.from_stage} />
            <ArrowRight aria-hidden className="h-4 w-4 text-ink-2" />
            <StageBadge stage={request.to_stage} />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning-ink">
            <Award aria-hidden className="h-3.5 w-3.5" />
            +25 pts on approval
          </span>
        </div>

        <section aria-labelledby="rv-narr" className="space-y-2">
          <h3 id="rv-narr" className="text-sm font-semibold text-ink">
            What the team reports
          </h3>
          <p className="rounded-xl bg-fill p-4 text-sm leading-relaxed text-ink">{narrative}</p>
          {request.student_notes && request.progress_description && (
            <p className="text-sm text-ink-2">Note: {request.student_notes}</p>
          )}
        </section>

        <section aria-labelledby="rv-ev" className="space-y-2">
          <h3 id="rv-ev" className="text-sm font-semibold text-ink">
            Evidence ({request.evidence_files.length})
          </h3>
          {request.evidence_files.length === 0 ? (
            <p className="text-sm text-ink-2">No files were attached to this request.</p>
          ) : (
            <ul className="space-y-2">
              {request.evidence_files.map((file) => (
                <li key={file.id} className="flex items-center gap-3 rounded-xl bg-fill p-3">
                  <FileText aria-hidden className="h-4 w-4 shrink-0 text-link" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{file.file_name}</p>
                    <p className="text-xs text-ink-2">{(file.file_size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <a
                    href={file.signed_url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 px-1 text-sm font-medium text-link hover:underline"
                  >
                    Open <span className="sr-only">{file.file_name} in a new tab</span>
                    <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {request.can_decide !== false && (
          <Field
            label="Your feedback"
            required
            hint="Saved to the audit trail and shown to the student team."
            error={fieldError}
          >
            <Textarea maxLength={2000}
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onBlur={() => setTouched(true)}
              data-autofocus
            />
          </Field>
        )}
      </div>
    </Modal>
  );
}
