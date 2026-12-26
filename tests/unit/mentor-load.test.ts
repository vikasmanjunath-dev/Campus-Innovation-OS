import { describe, it, expect } from "vitest";
import { mentorStageLoad } from "@/lib/mentor-load";
import type { LifecycleStage } from "@/types";

const now = Date.parse("2026-12-18T00:00:00Z");
const day = 86_400_000;
const p = (mentor_name: string, current_stage: LifecycleStage, status = "active", ageDays = 1) => ({
  mentor_name,
  current_stage,
  status,
  last_activity: new Date(now - ageDays * day).toISOString(),
});

describe("mentorStageLoad", () => {
  it("splits each mentor's projects by stage", () => {
    const [a] = mentorStageLoad([p("A", "idea"), p("A", "idea"), p("A", "pilot")], now);
    expect(a!.total).toBe(3);
    expect(a!.byStage).toEqual({ idea: 2, prototype: 0, validation: 0, pilot: 1, launched: 0 });
  });

  it("orders busiest first, then alphabetically", () => {
    const rows = mentorStageLoad([p("Zed", "idea"), p("Amy", "idea"), p("Bob", "idea"), p("Bob", "pilot")], now);
    expect(rows.map((r) => r.mentor)).toEqual(["Bob", "Amy", "Zed"]);
  });

  it("counts stalled projects and leaves archived ones out of the load", () => {
    const [a] = mentorStageLoad([p("A", "idea", "active", 45), p("A", "idea", "archived", 90), p("A", "pilot")], now);
    expect(a!.total).toBe(2);
    expect(a!.stalled).toBe(1);
  });

  it("keeps an unassigned bucket visible like any mentor", () => {
    const rows = mentorStageLoad([p("Not assigned", "idea")], now);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.mentor).toBe("Not assigned");
  });

  it("returns nothing for no projects and skips unknown stages", () => {
    expect(mentorStageLoad([], now)).toEqual([]);
    expect(mentorStageLoad([p("A", "archived" as LifecycleStage)], now)).toEqual([]);
  });

  it("does not mutate its input", () => {
    const input = [p("B", "idea"), p("A", "idea")];
    const copy = JSON.stringify(input);
    mentorStageLoad(input, now);
    expect(JSON.stringify(input)).toBe(copy);
  });
});

describe("mentorStageLoad grouping by id", () => {
  const q = (mentor_id: string | null, mentor_name: string) => ({ ...p(mentor_name, "idea"), mentor_id });

  it("keeps two mentors with the same name apart when ids differ", () => {
    const rows = mentorStageLoad([q("m1", "Dr. Rao"), q("m2", "Dr. Rao"), q("m2", "Dr. Rao")], now);
    expect(rows.map((r) => [r.mentor, r.total])).toEqual([["Dr. Rao", 2], ["Dr. Rao", 1]]);
    expect(new Set(rows.map((r) => r.key)).size).toBe(2);
  });

  it("merges rows for one mentor id even if the name differs", () => {
    expect(mentorStageLoad([q("m1", "Dr. Rao"), q("m1", "Dr. R. Rao")], now)).toHaveLength(1);
  });

  it("does not let a mentor named Not assigned absorb unassigned projects", () => {
    const rows = mentorStageLoad([q("m9", "Not assigned"), q(null, "Not assigned")], now);
    expect(rows).toHaveLength(2);
  });
});

describe("mentorStageLoad at scale", () => {
  it("groups 20,000 projects across 200 mentors well inside a frame budget", () => {
    const stages: LifecycleStage[] = ["idea", "prototype", "validation", "pilot", "launched"];
    const many = Array.from({ length: 20_000 }, (_, i) => ({
      ...p(`Mentor ${i % 200}`, stages[i % 5]!, "active", i % 60),
      mentor_id: `m${i % 200}`,
    }));
    const t0 = performance.now();
    const rows = mentorStageLoad(many, now);
    const ms = performance.now() - t0;
    expect(rows).toHaveLength(200);
    expect(rows.reduce((n, r) => n + r.total, 0)).toBe(20_000);
    expect(ms).toBeLessThan(250);
  });
});
