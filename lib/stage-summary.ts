import type { LifecycleStage } from "@/types";
import { STAGES_ORDER } from "@/lib/stages";
import { isStalled } from "@/lib/department/metrics";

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

export interface StageShare {
  stage: LifecycleStage;
  count: number;
  /** Whole-number share of all projects, 0 when there are none. */
  percent: number;
}

/** Per-stage count and share in lifecycle order, for a distribution bar. */
export function stageDistribution(projects: ReadonlyArray<{ current_stage: LifecycleStage }>): StageShare[] {
  const counts = countByStage(projects);
  const total = STAGES_ORDER.reduce((sum, s) => sum + counts[s], 0);
  return STAGES_ORDER.map((stage) => ({
    stage,
    count: counts[stage],
    percent: total === 0 ? 0 : Math.round((counts[stage] / total) * 100),
  }));
}

export interface StageSnapshotRow {
  stage: LifecycleStage;
  count: number;
  percent: number;
  /** Projects at this stage with no activity for STALE_DAYS; archived ones never count. */
  stalled: number;
}

/** One row per stage with count, share and stalled projects, for the reports page and its CSV. */
export function stageSnapshot(
  projects: ReadonlyArray<{ current_stage: LifecycleStage; status: string; last_activity?: string }>,
  now = Date.now(),
): StageSnapshotRow[] {
  return stageDistribution(projects).map((share) => ({
    ...share,
    stalled: projects.filter((p) => p.current_stage === share.stage && isStalled(p, now)).length,
  }));
}
