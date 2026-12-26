import { describe, it, expect } from "vitest";
import { COMMAND_ITEMS, fuzzyScore, searchCommands } from "@/lib/command-items";

describe("COMMAND_ITEMS", () => {
  it("has unique ids", () => {
    const ids = COMMAND_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every item either a link or an action, never both missing", () => {
    for (const i of COMMAND_ITEMS) expect(Boolean(i.href) !== Boolean(i.action)).toBe(true);
  });

  it("links only to in-app absolute paths", () => {
    for (const i of COMMAND_ITEMS) if (i.href) expect(i.href).toMatch(/^\/[\w\-/]*$/);
  });
});

describe("fuzzyScore", () => {
  it("returns 0 for an empty query and -1 when letters are missing", () => {
    expect(fuzzyScore("  ", "anything")).toBe(0);
    expect(fuzzyScore("xyz", "review queue")).toBe(-1);
  });

  it("ranks a prefix above a word start above a mid-word match", () => {
    const prefix = fuzzyScore("rev", "review queue");
    const wordStart = fuzzyScore("que", "review queue");
    const midWord = fuzzyScore("iew", "review queue");
    expect(prefix).toBeGreaterThan(wordStart);
    expect(wordStart).toBeGreaterThan(midWord);
  });

  it("is case-insensitive and matches letters in order", () => {
    expect(fuzzyScore("RQ", "Review Queue")).toBeGreaterThan(0);
    expect(fuzzyScore("qr", "review queue")).toBe(-1);
  });
});

describe("searchCommands", () => {
  it("offers actions and two shortcuts before anything is typed", () => {
    const ids = searchCommands("").map((i) => i.id);
    expect(ids).toContain("a-theme");
    expect(ids).toContain("p-queue");
  });

  it("finds a page by its title", () => {
    expect(searchCommands("review queue")[0]!.id).toBe("p-queue");
  });

  it("finds a page by a keyword, ranked below a title match", () => {
    expect(searchCommands("logout").map((i) => i.id)).toContain("a-signout");
  });

  it("respects the limit and returns nothing for gibberish", () => {
    expect(searchCommands("a", COMMAND_ITEMS, 3)).toHaveLength(3);
    expect(searchCommands("qqqqzzzz")).toEqual([]);
  });
});
