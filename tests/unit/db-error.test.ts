import { describe, expect, it } from "vitest";
import { dbMessage } from "@/lib/db-error";

describe("database error messages", () => {
  it("passes on messages written for people and hides the rest", () => {
    expect(dbMessage({ code: "P0001", message: "Feedback is required" })).toBe("Feedback is required");
    expect(dbMessage({ code: "23505", message: 'duplicate key value violates unique constraint "x"' })).toBe("That already exists.");
    expect(dbMessage({ code: "23514", message: "violates check constraint len_bio" })).toContain("not valid");
    expect(dbMessage({ code: "42501", message: "new row violates row-level security policy" })).toContain("permission");
    expect(dbMessage({ code: "XX000", message: "internal detail" })).toBe("Could not save. Try again.");
  });
});
