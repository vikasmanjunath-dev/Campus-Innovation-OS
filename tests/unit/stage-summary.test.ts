import { describe, it, expect } from "vitest";
import { countByStage, filterByStage, stageDistribution, stageSnapshot } from "@/lib/stage-summary";
import type { LifecycleStage } from "@/types";

const p = (id: string, current_stage: LifecycleStage) => ({ id, current_stage });
const sample = [p("a", "idea"), p("b", "pilot"), p("c", "idea"), p("d", "launched")];

describe("countByStage", () => {
  it("counts per stage and keeps empty stages at zero", () => {
    expect(countByStage(sample)).toEqual({ idea: 2, prototype: 0, validation: 0, pilot: 1, launched: 1 });
  });

  it("returns all zeros for no projects", () => {
    expect(Object.values(countByStage([]))).toEqual([0, 0, 0, 0, 0]);
  });

  it("ignores a row with an unknown stage rather than inventing a bucket", () => {
    const counts = countByStage([p("x", "archived" as LifecycleStage)]);
    expect(Object.keys(counts)).toHaveLength(5);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(0);
  });
});

describe("filterByStage", () => {
  it("keeps one stage in original order", () => {
    expect(filterByStage(sample, "idea").map((x) => x.id)).toEqual(["a", "c"]);
  });

  it("returns a copy for all, not the same array", () => {
    const all = filterByStage(sample, "all");
    expect(all).toEqual(sample);
    expect(all).not.toBe(sample);
  });

  it("returns nothing for a stage with no projects", () => {
    expect(filterByStage(sample, "validation")).toEqual([]);
  });
});

describe("stageDistribution", () => {
  it("lists all five stages in lifecycle order with counts and shares", () => {
    const d = stageDistribution(sample);
    expect(d.map((x) => x.stage)).toEqual(["idea", "prototype", "validation", "pilot", "launched"]);
    expect(d.map((x) => x.count)).toEqual([2, 0, 0, 1, 1]);
    expect(d.map((x) => x.percent)).toEqual([50, 0, 0, 25, 25]);
  });

  it("reports zero shares, not NaN, when there are no projects", () => {
    expect(stageDistribution([]).every((x) => x.count === 0 && x.percent === 0)).toBe(true);
  });
});

describe("stageSnapshot", () => {
  const now = Date.parse("2026-12-18T00:00:00Z");
  const day = 86_400_000;
  const row = (stage: LifecycleStage, status: string, ageDays: number) => ({
    current_stage: stage,
    status,
    last_activity: new Date(now - ageDays * day).toISOString(),
  });

  it("counts stalled projects per stage and ignores archived ones", () => {
    const snap = stageSnapshot(
      [row("idea", "active", 45), row("idea", "active", 5), row("idea", "archived", 90), row("pilot", "active", 31)],
      now,
    );
    expect(snap.map((r) => [r.stage, r.count, r.stalled])).toEqual([
      ["idea", 3, 1],
      ["prototype", 0, 0],
      ["validation", 0, 0],
      ["pilot", 1, 1],
      ["launched", 0, 0],
    ]);
  });

  it("treats a project at exactly the stale limit as active", () => {
    expect(stageSnapshot([row("idea", "active", 30)], now)[0]!.stalled).toBe(0);
  });

  it("does not call a project with no recorded activity stalled", () => {
    expect(stageSnapshot([{ current_stage: "idea", status: "active" }], now)[0]!.stalled).toBe(0);
  });
});
