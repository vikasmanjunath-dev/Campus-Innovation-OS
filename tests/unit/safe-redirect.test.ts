import { describe, it, expect } from "vitest";
import { safeRedirectPath } from "@/lib/safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps in-app dashboard paths", () => {
    expect(safeRedirectPath("/dashboard/mentor")).toBe("/dashboard/mentor");
    expect(safeRedirectPath("/dashboard/student/projects?x=1")).toBe("/dashboard/student/projects?x=1");
  });
  it.each([
    "//evil.com",
    "https://evil.com",
    "/\\evil.com",
    "%2F%2Fevil.com",
    "javascript:alert(1)",
    "/login",
    "/dashboard\n/x",
    "%E0%A4%A",
  ])("rejects %s", (bad) => {
    expect(safeRedirectPath(bad)).toBe("/dashboard/student");
  });
  it("falls back for empty values and honours a custom fallback", () => {
    expect(safeRedirectPath(null)).toBe("/dashboard/student");
    expect(safeRedirectPath("", "/x")).toBe("/x");
  });
});
