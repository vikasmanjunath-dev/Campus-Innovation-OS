import { getStageJourney } from "@/lib/stage-journey";
import type { LifecycleStage } from "@/types";

/** Read-only progress list: finished stages, the current one, and what the next needs. */
export function StageJourney({ stage, className }: { stage: LifecycleStage; className?: string }) {
  const { steps, percent, position, next, nextEvidence } = getStageJourney(stage);
  return (
    <section aria-label="Stage progress" className={className}>
      <div
        role="progressbar"
        aria-label="Lifecycle completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-sm font-medium">
        Step {position.current} of {position.total} · {percent}% of the lifecycle complete
      </p>
      <ol className="mt-2 flex flex-wrap gap-2 text-sm">
        {steps.map((s) => (
          <li
            key={s.stage}
            data-state={s.state}
            aria-current={s.state === "current" ? "step" : undefined}
            className={s.state === "upcoming" ? "text-muted-foreground" : s.state === "current" ? "text-foreground" : "text-foreground/80"}
          >
            <span className="font-medium">{s.label}</span>
            <span className="sr-only">{s.state === "done" ? " (done)" : s.state === "current" ? " (current)" : " (upcoming)"}</span>
          </li>
        ))}
      </ol>
      {next && nextEvidence ? (
        <p className="mt-2 text-sm text-muted-foreground">Next: {nextEvidence}</p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">All stages complete.</p>
      )}
    </section>
  );
}
