import { stageDistribution } from "@/lib/stage-summary";
import { STAGE_META } from "@/lib/stages";
import type { LifecycleStage } from "@/types";

/** Segmented bar showing how projects spread across the lifecycle, with a text list as the accessible form. */
export function StageDistribution({ projects }: { projects: ReadonlyArray<{ current_stage: LifecycleStage }> }) {
  const shares = stageDistribution(projects);
  const total = shares.reduce((sum, s) => sum + s.count, 0);
  return (
    <section aria-label="Stage distribution">
      <div aria-hidden="true" className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
        {shares.filter((s) => s.count > 0).map((s) => (
          <div key={s.stage} data-stage={s.stage} className="h-full border-r border-background bg-primary last:border-r-0" style={{ width: `${(s.count / total) * 100}%`, opacity: 0.35 + 0.65 * (STAGE_META[s.stage].step / 5) }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {shares.map((s) => (
          <li key={s.stage}>
            <span className="font-medium text-foreground">{STAGE_META[s.stage].label}</span> {s.count} ({s.percent}%)
          </li>
        ))}
      </ul>
    </section>
  );
}
