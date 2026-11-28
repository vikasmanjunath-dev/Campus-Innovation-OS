"use client";

import * as React from "react";
import { LifecycleStage, VerificationStatus } from "@/types";
import { STAGES_ORDER, STAGE_META, getNextStage } from "@/lib/validation/project";
import { StageBadge } from "@/components/ui/stage-badge";
import { CheckCircle2, Clock, ArrowRight, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface StageProgressTrackerProps {
  currentStage: LifecycleStage;
  pendingRequest?: {
    toStage: LifecycleStage;
    status: VerificationStatus;
  } | null;
  className?: string;
}

export function StageProgressTracker({
  currentStage,
  pendingRequest,
  className,
}: StageProgressTrackerProps) {
  const currentIdx = STAGES_ORDER.indexOf(currentStage);

  return (
    <div className={cn("rounded-2xl border border-hairline bg-surface p-5 shadow-xs space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-hairline pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink-2">Approved State:</span>
          <StageBadge stage={currentStage} />
        </div>

        {pendingRequest ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning-ink border border-warning-line">
            <Clock className="h-3.5 w-3.5 text-warning-ink animate-pulse" />
            <span>
              Transition Pending Review: {STAGE_META[currentStage].label} → {STAGE_META[pendingRequest.toStage].label}
            </span>
          </div>
        ) : (
          <div className="text-xs text-ink-2">
            {getNextStage(currentStage)
              ? `Next eligible transition: ${STAGE_META[getNextStage(currentStage)!].label}`
              : "Project successfully reached final launch milestone"}
          </div>
        )}
      </div>

      {/* 5-Stage Stepper Track */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        {STAGES_ORDER.map((stage, idx) => {
          const meta = STAGE_META[stage];
          const isPassed = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isTarget = pendingRequest?.toStage === stage;
          const isUpcoming = idx > currentIdx && !isTarget;

          return (
            <div
              key={stage}
              className={cn(
                "rounded-xl border p-3 text-center space-y-1.5 transition-all relative overflow-hidden",
                isPassed && "border-success-line bg-success-soft text-success-ink",
                isCurrent && "border-action/30 bg-action/10 text-ink shadow-xs ring-1 ring-action",
                isTarget && "border-warning-line bg-warning-soft shadow-xs",
                isUpcoming && "border-hairline bg-fill text-ink-2"
              )}
            >
              <div className="flex items-center justify-center gap-1">
                {isPassed ? (
                  <CheckCircle2 className="h-4 w-4 text-success-ink" />
                ) : isTarget ? (
                  <Clock className="h-3.5 w-3.5 text-warning-ink" />
                ) : (
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full text-xs font-bold",
                      isCurrent ? "bg-action text-on-action" : "bg-fill-3 text-ink-2"
                    )}
                  >
                    {meta.step}
                  </span>
                )}
                <span className="text-xs font-bold truncate">{meta.label}</span>
              </div>

              <p className={`text-xs line-clamp-2 leading-tight ${isCurrent ? "text-ink" : "text-ink-2"}`}>
                {isPassed ? "Verified by Mentor" : isCurrent ? "Active Stage" : meta.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Stage Protection Notice */}
      <div className="flex items-center gap-1.5 text-xs text-ink-2 pt-1">
        <ShieldAlert className="h-3.5 w-3.5 text-link shrink-0" />
        <span>
          Stage progression is immutable and strictly requires mentor approval accompanied by verified evidence.
        </span>
      </div>
    </div>
  );
}
