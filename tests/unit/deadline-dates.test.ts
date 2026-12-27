import { describe, it, expect } from "vitest";
import { isDay, addDays, daysBetween, monthOf, shiftMonth, monthGrid, monthLabel } from "@/lib/deadlines/dates";

describe("isDay", () => {
  it("accepts real days, including a leap day", () => {
    expect(isDay("2026-12-09")).toBe(true);
    expect(isDay("2028-02-29")).toBe(true);
  });
  it("rejects rollovers and other shapes", () => {
    for (const bad of ["2026-02-30", "2027-02-29", "2026-13-01", "9 Dec 2026", ""]) expect(isDay(bad)).toBe(false);
  });
});

describe("addDays", () => {
  it("crosses month and year ends in both directions", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("daysBetween", () => {
  it("is signed and zero for the same day", () => {
    expect(daysBetween("2026-12-01", "2026-12-04")).toBe(3);
    expect(daysBetween("2026-12-04", "2026-12-01")).toBe(-3);
    expect(daysBetween("2026-12-01", "2026-12-01")).toBe(0);
  });
});

describe("monthOf", () => {
  it("keeps year and month", () => expect(monthOf("2026-12-09")).toBe("2026-12"));
});

describe("shiftMonth", () => {
  it("steps across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(shiftMonth("2027-01", 14)).toBe("2028-03");
  });
});

describe("monthGrid", () => {
  it("starts on Monday and holds every day once", () => {
    const weeks = monthGrid("2026-12");
    expect(weeks[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
  it("needs no padding for a four-week February", () => {
    expect(monthGrid("2027-02")).toHaveLength(4);
  });
});

describe("monthLabel", () => {
  it("names the month and year", () => expect(monthLabel("2026-12")).toBe("December 2026"));
});
