import { describe, it, expect } from "vitest";
import { escapeText, foldLine, toEvent, toCalendar } from "@/lib/deadlines/ics";

const item = { id: "m1", title: "Field test; round 2", due_on: "2026-12-31", project_id: "p1", project_title: "AeroMesh" };

describe("escapeText", () => {
  it("escapes separators and backslashes", () => expect(escapeText("a;b,c\\d")).toBe("a\\;b\\,c\\\\d"));
  it("keeps a line break from adding a property", () => {
    expect(escapeText("x\r\nATTENDEE:evil")).toBe("x\\nATTENDEE:evil");
  });
});

describe("foldLine", () => {
  it("leaves a short line alone", () => expect(foldLine("SUMMARY:hi")).toBe("SUMMARY:hi"));
  it("folds long multi-byte text within 75 octets and loses nothing", () => {
    const line = `SUMMARY:${"é".repeat(100)}`;
    const folded = foldLine(line);
    for (const part of folded.split("\r\n")) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });
});

describe("toEvent", () => {
  it("writes an all-day event with an exclusive end and a stable UID", () => {
    const lines = toEvent(item, new Date("2026-12-28T10:00:00Z"));
    expect(lines).toContain("DTSTART;VALUE=DATE:20261231");
    expect(lines).toContain("DTEND;VALUE=DATE:20270101");
    expect(lines).toContain("DTSTAMP:20261228T100000Z");
    expect(lines).toContain("UID:m1@campus-innovation-os");
    expect(lines).toContain("SUMMARY:Field test\\; round 2");
  });
});

describe("toCalendar", () => {
  it("wraps events, uses CRLF and skips bad dates", () => {
    const text = toCalendar([item, { ...item, id: "m2", due_on: "soon" }], new Date(0));
    expect(text.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(text.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  });
});
