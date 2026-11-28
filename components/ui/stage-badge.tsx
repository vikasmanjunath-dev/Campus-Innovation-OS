import * as React from "react";
import { cn } from "@/lib/utils";
import { LifecycleStage } from "@/types";

interface StageBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  stage: LifecycleStage;
  stepNumber?: boolean;
}

const STAGE_CONFIG: Record<LifecycleStage, { label: string; step: number; className: string }> = {
  idea: { label: "Idea", step: 1, className: "bg-fill-2 text-ink" },
  prototype: { label: "Prototype", step: 2, className: "bg-action/10 text-link" },
  validation: { label: "Validation", step: 3, className: "bg-warning-soft text-warning-ink" },
  pilot: { label: "Pilot", step: 4, className: "bg-success-soft text-success-ink" },
  launched: { label: "Launched", step: 5, className: "bg-inverse text-on-inverse" },
};

export function StageBadge({ stage, stepNumber = true, className, ...props }: StageBadgeProps) {
  const config = STAGE_CONFIG[stage] || STAGE_CONFIG.idea;

  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-xs font-semibold leading-none", !stepNumber && "pl-2.5", config.className, className)}
      {...props}
    >
      {stepNumber && (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface/80 text-xs font-bold tabular-nums text-ink">
          {config.step}
        </span>
      )}
      <span>{config.label}</span>
    </span>
  );
}
