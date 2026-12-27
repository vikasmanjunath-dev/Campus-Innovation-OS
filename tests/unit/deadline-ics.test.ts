import { describe, it, expect } from "vitest";
import { escapeText, foldLine } from "@/lib/deadlines/ics";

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
