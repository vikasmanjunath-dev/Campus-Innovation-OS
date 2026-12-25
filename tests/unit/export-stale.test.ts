import { describe, expect, it } from "vitest";
import { buildReport, csvCell, isStale, isStalled, latest, STALE_DAYS, toCsv } from "@/lib/department/metrics";
import { isoDay } from "@/lib/format";

describe("toCsv", () => {
  it("quotes every cell and neutralises formulas", () => {
    expect(toCsv(["a", "b"], [["=1+1", 'say "hi", ok']])).toBe(`"a","b"\r\n"'=1+1","say ""hi"", ok"`);
  });
});

describe("isStale", () => {
  const now = Date.parse("2026-12-10T00:00:00Z");
  const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
  it("is true only past the limit", () => {
    expect(isStale(ago(STALE_DAYS + 1), now)).toBe(true);
    expect(isStale(ago(STALE_DAYS - 1), now)).toBe(false);
  });
  it("treats a missing or broken date as not stale", () => {
    expect(isStale(undefined, now)).toBe(false);
    expect(isStale("soon", now)).toBe(false);
  });
});

describe("latest", () => {
  it("picks the newest readable date", () => {
    expect(latest("2026-01-02T00:00:00Z", null, "2026-03-01T00:00:00Z", "x")).toBe("2026-03-01T00:00:00.000Z");
    expect(latest(null, undefined)).toBeUndefined();
  });
});

describe("isStalled", () => {
  const long = "2020-01-01T00:00:00Z";
  it("never flags an archived project", () => {
    expect(isStalled({ status: "Active", last_activity: long })).toBe(true);
    expect(isStalled({ status: "Archived", last_activity: long })).toBe(false);
  });
});

describe("project activity", () => {
  it("takes the newest of edits, requests, milestones and feedback", () => {
    const project = { id: "p", title: "T", current_stage: "idea" as const, status: "active", technology_stack: [], created_by: "s", mentor_id: null, updated_at: "2026-01-01T00:00:00Z" };
    const rows = { projects: [project], members: [], achievements: [], reviews: [], profiles: [], evidence: [], requests: [], milestones: [{ project_id: "p", created_at: "2026-02-01T00:00:00Z", done_at: null }], feedback: [{ project_id: "p", created_at: "2026-03-01T00:00:00Z" }] };
    expect(buildReport(rows, "all").projects[0]!.last_activity).toBe("2026-03-01T00:00:00.000Z");
  });
});

describe("spreadsheet safety", () => {
  it.each(["=1", "+1", "-1", "@a", "\tx", "\rx", "\nx", "＝1", "＋1", "－1", "＠a"])("neutralises a cell starting %j", (value) => {
    expect(csvCell(value).startsWith(`"'`)).toBe(true);
  });
});

describe("isoDay", () => {
  it("gives the India calendar day, matching what the screen shows", () => {
    expect(isoDay("2026-12-09T20:00:00Z")).toBe("2026-12-10");
    expect(isoDay(undefined)).toBe("");
  });
});
