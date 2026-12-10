import { describe, expect, it } from "vitest";
import { isStale, latest, STALE_DAYS, toCsv } from "@/lib/department/metrics";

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
