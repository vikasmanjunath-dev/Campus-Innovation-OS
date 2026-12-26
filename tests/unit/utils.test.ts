import { describe, it, expect } from "vitest";
import { cn, initialsOf } from "@/lib/utils";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("lets the later Tailwind utility win a conflict", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("accepts conditional object syntax", () => {
    expect(cn("base", { on: true, off: false })).toBe("base on");
  });
});

describe("initialsOf", () => {
  it("takes the first and last initials, uppercased", () => {
    expect(initialsOf("aarav kumar sharma")).toBe("AS");
  });

  it("gives one letter for a single name", () => {
    expect(initialsOf("Aarav")).toBe("A");
  });

  it("ignores extra spaces around and between words", () => {
    expect(initialsOf("  Aarav    Sharma  ")).toBe("AS");
  });

  it("falls back to U for an empty or blank name", () => {
    expect(initialsOf("")).toBe("U");
    expect(initialsOf("   ")).toBe("U");
  });
});
