import { describe, expect, it } from "vitest";
import { institutionSchema, parseDomains } from "@/lib/validation/institution";

describe("institution settings", () => {
  const base = { id: "a0000000-0000-0000-0000-000000000001", name: "Apex" };

  it("normalises domains and treats empty as no limit", () => {
    expect(parseDomains(" @College.edu, college.edu  alumni.college.edu ")).toEqual(["college.edu", "alumni.college.edu"]);
    expect(parseDomains("")).toEqual([]);
    expect(institutionSchema.safeParse({ ...base, domains: "" }).success).toBe(true);
  });

  it("refuses things that are not domains", () => {
    for (const domains of ["college", "a@college.edu", "http://college.edu"]) {
      expect(institutionSchema.safeParse({ ...base, domains }).success).toBe(false);
    }
  });
});
