import { describe, expect, it } from "vitest";
import { formatDate, formatTime } from "@/lib/format";

describe("date format", () => {
  it("uses day, short month, year in India time", () => {
    expect(formatDate("2026-12-09T10:00:00Z")).toBe("9 Dec 2026");
    // 20:00 UTC is 01:30 the next day in India.
    expect(formatDate("2026-12-09T20:00:00Z")).toBe("10 Dec 2026");
  });
  it("shows the time in India time", () => {
    expect(formatTime("2026-12-09T04:30:00Z").toLowerCase()).toBe("10:00 am");
  });
  it("returns an empty string for missing or invalid input", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate("not a date")).toBe("");
    expect(formatTime(undefined)).toBe("");
  });
});
