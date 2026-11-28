import * as React from "react";
import { ProjectStageHistory } from "@/types";
import { StageBadge } from "@/components/ui/stage-badge";
import { History, CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";

interface ProjectHistoryTimelineProps {
  history: ProjectStageHistory[];
}

export function ProjectHistoryTimeline({ history }: ProjectHistoryTimelineProps) {
  if (!history || history.length === 0) {
    return (
      <div className="rounded-xl border border-hairline bg-fill p-6 text-center text-xs text-ink-2">
        <History className="h-6 w-6 text-ink-2 mx-auto mb-2" />
        <p className="font-semibold text-ink">No approved stage transitions yet</p>
        <p className="text-xs text-ink-2 mt-0.5">
          Transition approvals and mentor verification decisions will appear here chronologically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-link" />
        <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
          Approved Stage Transition History (Auditable)
        </h4>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-fill-3">
        {history.map((record) => (
          <div key={record.id} className="relative space-y-1 text-xs">
            {/* Timeline node */}
            <div className="absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success-soft text-success-ink ring-4 ring-surface">
              <CheckCircle2 className="h-3 w-3" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-ink">Advanced:</span>
              <StageBadge stage={record.from_stage} />
              <ArrowRight className="h-3 w-3 text-ink-2" />
              <StageBadge stage={record.to_stage} />
              <span className="text-ink-2">•</span>
              <span className="text-xs text-ink-2">
                {new Date(record.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            <div className="rounded-lg bg-fill p-3 border border-hairline space-y-1">
              <div className="flex items-center gap-1 font-semibold text-ink text-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-link" />
                <span>Approved by: {record.approved_by}</span>
              </div>
              <p className="text-ink-2 text-xs leading-relaxed">
                Evidence verified: {record.evidence_summary}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
