import { describe, it, expect } from "vitest";
import { monthlyTrend } from "@/lib/department/metrics";

const now = new Date("2026-12-19T10:00:00Z");
const project = (created_at: string) => ({ created_at }) as never;
const request = (status: string, reviewed_at?: string) => ({ status, reviewed_at }) as never;

describe("monthlyTrend", () => {
  it("returns the six UTC months ending with the current one, oldest first", () => {
    expect(monthlyTrend({ projects: [], requests: [] }, now).map((m) => m.month)).toEqual([
      "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
    ]);
  });

  it("crosses a year boundary correctly", () => {
    const months = monthlyTrend({ projects: [], requests: [] }, new Date("2027-02-03T00:00:00Z")).map((m) => m.month);
    expect(months).toEqual(["2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02"]);
  });

  it("counts projects created in each month", () => {
    const t = monthlyTrend({ projects: [project("2026-12-01T00:00:00Z"), project("2026-12-31T23:59:59Z"), project("2026-10-15T00:00:00Z")], requests: [] }, now);
    expect(t.find((m) => m.month === "2026-12")?.created).toBe(2);
    expect(t.find((m) => m.month === "2026-10")?.created).toBe(1);
  });

  it("counts only verified requests, by review month", () => {
    const t = monthlyTrend({ projects: [], requests: [request("verified", "2026-11-05T00:00:00Z"), request("submitted", "2026-11-06T00:00:00Z"), request("verified")] }, now);
    expect(t.find((m) => m.month === "2026-11")?.advanced).toBe(1);
  });

  it("ignores activity older than the six-month window", () => {
    const t = monthlyTrend({ projects: [project("2025-01-01T00:00:00Z")], requests: [] }, now);
    expect(t.reduce((n, m) => n + m.created, 0)).toBe(0);
  });
});
