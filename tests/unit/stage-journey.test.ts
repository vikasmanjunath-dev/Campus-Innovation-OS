import { describe, it, expect } from "vitest";
import { getStageJourney, isLifecycleStage } from "@/lib/stage-journey";
import { STAGES_ORDER } from "@/lib/stages";
import type { LifecycleStage } from "@/types";

describe("getStageJourney", () => {
  it("starts at zero with every later stage upcoming", () => {
    const j = getStageJourney("idea");
    expect(j.percent).toBe(0);
    expect(j.steps.map((s) => s.state)).toEqual(["current", "upcoming", "upcoming", "upcoming", "upcoming"]);
    expect(j.next).toBe("prototype");
  });

  it("marks earlier stages done and reports the next evidence", () => {
    const j = getStageJourney("validation");
    expect(j.percent).toBe(50);
    expect(j.steps.map((s) => s.state)).toEqual(["done", "done", "current", "upcoming", "upcoming"]);
    expect(j.next).toBe("pilot");
    expect(j.nextEvidence).toMatch(/pilot/i);
  });

  it("reports a one-based position out of the total", () => {
    expect(getStageJourney("idea").position).toEqual({ current: 1, total: 5 });
    expect(getStageJourney("pilot").position).toEqual({ current: 4, total: 5 });
    expect(getStageJourney("launched").position).toEqual({ current: 5, total: 5 });
  });

  it("names the previous stage, and none at the start", () => {
    expect(getStageJourney("idea").previous).toBeNull();
    expect(getStageJourney("validation").previous).toBe("prototype");
  });

  it("counts the stages still ahead", () => {
    expect(getStageJourney("idea").remaining).toBe(4);
    expect(getStageJourney("pilot").remaining).toBe(1);
    expect(getStageJourney("launched").remaining).toBe(0);
  });

  it("is complete once launched, with nothing next", () => {
    const j = getStageJourney("launched");
    expect(j.percent).toBe(100);
    expect(j.next).toBeNull();
    expect(j.nextEvidence).toBeNull();
  });

  it("has exactly one current step for every stage and rises monotonically", () => {
    let last = -1;
    for (const stage of STAGES_ORDER) {
      const j = getStageJourney(stage);
      expect(j.steps.filter((s) => s.state === "current")).toHaveLength(1);
      expect(j.percent).toBeGreaterThan(last);
      last = j.percent;
    }
  });

  it("keeps remaining equal to total minus position for every stage", () => {
    for (const stage of STAGES_ORDER) {
      const { position, remaining } = getStageJourney(stage);
      expect(remaining).toBe(position.total - position.current);
    }
  });

  it("rejects an unknown stage instead of guessing", () => {
    expect(() => getStageJourney("archived" as LifecycleStage)).toThrow(/Unknown lifecycle stage/);
  });
});

describe("isLifecycleStage", () => {
  it("accepts every known stage", () => {
    for (const stage of STAGES_ORDER) expect(isLifecycleStage(stage)).toBe(true);
  });

  it("rejects unknown strings, other types and inherited property names", () => {
    for (const bad of ["archived", "", "IDEA", "constructor", null, undefined, 3, {}]) {
      expect(isLifecycleStage(bad)).toBe(false);
    }
  });
});
