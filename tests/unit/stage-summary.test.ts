import { describe, it, expect } from "vitest";
import { countByStage, filterByStage, stageDistribution } from "@/lib/stage-summary";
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
