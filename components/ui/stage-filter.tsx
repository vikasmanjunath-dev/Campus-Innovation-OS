"use client";

import { Chip } from "@/components/ui/chip";
import { STAGES_ORDER, STAGE_META } from "@/lib/stages";
import type { LifecycleStage } from "@/types";

export type StageFilterValue = LifecycleStage | "all";

/** Filter chips for the five stages plus All, each with its project count. */
export function StageFilter({
  value,
  counts,
  onChange,
}: {
  value: StageFilterValue;
  counts: Record<LifecycleStage, number>;
  onChange: (next: StageFilterValue) => void;
}) {
  const total = STAGES_ORDER.reduce((sum, s) => sum + counts[s], 0);
  return (
    <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-2">
      <Chip selected={value === "all"} onClick={() => onChange("all")}>All ({total})</Chip>
      {STAGES_ORDER.map((s) => (
        <Chip key={s} selected={value === s} onClick={() => onChange(s)}>
          {STAGE_META[s].label} ({counts[s]})
        </Chip>
      ))}
    </div>
  );
}
