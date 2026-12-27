import { describe, it, expect } from "vitest";
import { isDay } from "@/lib/deadlines/dates";

describe("isDay", () => {
  it("accepts real days, including a leap day", () => {
    expect(isDay("2026-12-09")).toBe(true);
    expect(isDay("2028-02-29")).toBe(true);
  });
  it("rejects rollovers and other shapes", () => {
    for (const bad of ["2026-02-30", "2027-02-29", "2026-13-01", "9 Dec 2026", ""]) expect(isDay(bad)).toBe(false);
  });
});
