import { getStageJourney } from "@/lib/stage-journey";
import type { LifecycleStage } from "@/types";

/** Compact one-line progress for cards: "Step 2 of 5" with a thin bar. */
export function StageMeter({ stage, className }: { stage: LifecycleStage; className?: string }) {
  const { position, percent } = getStageJourney(stage);
  return (
    <div className={className}>
      <div
        role="progressbar"
        aria-label="Lifecycle completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Step {position.current} of {position.total}</p>
    </div>
  );
}
