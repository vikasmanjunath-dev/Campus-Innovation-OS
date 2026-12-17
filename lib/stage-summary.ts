import type { LifecycleStage } from "@/types";
import { STAGES_ORDER } from "@/lib/stages";

/** Number of projects at each lifecycle stage; every stage is present, even at zero. */
export function countByStage(projects: ReadonlyArray<{ current_stage: LifecycleStage }>): Record<LifecycleStage, number> {
  const counts = Object.fromEntries(STAGES_ORDER.map((s) => [s, 0])) as Record<LifecycleStage, number>;
  for (const p of projects) if (p.current_stage in counts) counts[p.current_stage] += 1;
  return counts;
}

/** Keeps projects at one stage, or all of them for "all". Order is preserved. */
export function filterByStage<T extends { current_stage: LifecycleStage }>(projects: readonly T[], stage: LifecycleStage | "all"): T[] {
  return stage === "all" ? [...projects] : projects.filter((p) => p.current_stage === stage);
}
