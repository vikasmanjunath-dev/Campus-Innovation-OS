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
    expect(a.total).toBe(3);
    expect(a.byStage).toEqual({ idea: 2, prototype: 0, validation: 0, pilot: 1, launched: 0 });
  });

  it("orders busiest first, then alphabetically", () => {
    const rows = mentorStageLoad([p("Zed", "idea"), p("Amy", "idea"), p("Bob", "idea"), p("Bob", "pilot")], now);
    expect(rows.map((r) => r.mentor)).toEqual(["Bob", "Amy", "Zed"]);
  });

  it("counts stalled projects and leaves archived ones out of the load", () => {
    const [a] = mentorStageLoad([p("A", "idea", "active", 45), p("A", "idea", "archived", 90), p("A", "pilot")], now);
    expect(a.total).toBe(2);
    expect(a.stalled).toBe(1);
  });

  it("keeps an unassigned bucket visible like any mentor", () => {
    const rows = mentorStageLoad([p("Not assigned", "idea")], now);
    expect(rows).toHaveLength(1);
    expect(rows[0].mentor).toBe("Not assigned");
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
