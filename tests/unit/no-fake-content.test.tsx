import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { academicYearLabel } from "@/lib/format";

const read = (p: string) => readFileSync(p, "utf8");

describe("pages show only real records", () => {
  it("the public profile has no built-in project", () => {
    expect(read("app/u/[slug]/page.tsx")).not.toMatch(/AeroMesh|Mentor Reviewed/);
  });
  it("the department overview shows no made-up numbers while loading", () => {
    expect(read("app/dashboard/department/page.tsx")).not.toMatch(/\?\? (24|14|2\.8)\b|CSE Department|AY 2\d-2\d/);
  });
  it("the academic year turns over on 1 July, India time", () => {
    expect(academicYearLabel(new Date("2026-06-30T18:00:00Z"))).toBe("AY 2025-26"); // 30 June 23:30 IST
    expect(academicYearLabel(new Date("2026-06-30T19:00:00Z"))).toBe("AY 2026-27"); // 1 July 00:30 IST
    expect(academicYearLabel(new Date("2026-12-25T00:00:00Z"))).toBe("AY 2026-27");
  });
});
