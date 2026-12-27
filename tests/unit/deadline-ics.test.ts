import { describe, it, expect } from "vitest";
import { escapeText } from "@/lib/deadlines/ics";

const item = { id: "m1", title: "Field test; round 2", due_on: "2026-12-31", project_id: "p1", project_title: "AeroMesh" };

describe("escapeText", () => {
  it("escapes separators and backslashes", () => expect(escapeText("a;b,c\\d")).toBe("a\\;b\\,c\\\\d"));
  it("keeps a line break from adding a property", () => {
    expect(escapeText("x\r\nATTENDEE:evil")).toBe("x\\nATTENDEE:evil");
  });
});
