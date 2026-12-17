import type { LifecycleStage } from "@/types";
import { STAGES_ORDER, STAGE_META } from "@/lib/stages";

export function isLifecycleStage(value: unknown): value is LifecycleStage {
  return typeof value === "string" && (STAGES_ORDER as string[]).includes(value);
}

export type JourneyState = "done" | "current" | "upcoming";

export interface JourneyStep {
  stage: LifecycleStage;
  label: string;
  state: JourneyState;
}

export interface StageJourney {
  steps: JourneyStep[];
  /** Whole-number share of stages completed before the current one, 0–100. */
  percent: number;
  /** One-based position of the current stage and the number of stages in all. */
  position: { current: number; total: number };
  /** The stage before the current one, or null at the first stage. */
  previous: LifecycleStage | null;
  /** How many stages are still ahead of the project. */
  remaining: number;
  /** The stage a project moves to next, or null once it has launched. */
  next: LifecycleStage | null;
  /** Evidence the next stage asks for, so students know what to prepare. */
  nextEvidence: string | null;
}

/** Describes where a project sits in the lifecycle and what the next step needs. */
export function getStageJourney(current: LifecycleStage): StageJourney {
  const index = STAGES_ORDER.indexOf(current);
  if (!isLifecycleStage(current) || index < 0) throw new Error(`Unknown lifecycle stage: ${String(current)}`);

  const steps = STAGES_ORDER.map((stage, i): JourneyStep => ({
    stage,
    label: STAGE_META[stage].label,
    state: i < index ? "done" : i === index ? "current" : "upcoming",
  }));
  const next = STAGES_ORDER[index + 1] ?? null;
  const previous = STAGES_ORDER[index - 1] ?? null;

  return {
    steps,
    position: { current: index + 1, total: STAGES_ORDER.length },
    percent: Math.round((index / (STAGES_ORDER.length - 1)) * 100),
    remaining: STAGES_ORDER.length - 1 - index,
    previous,
    next,
    nextEvidence: next ? STAGE_META[next].evidenceRequirement : null,
  };
}
