import { describe, it, expect, vi, afterEach } from "vitest";
import { orThrow } from "@/lib/supabase/or-throw";

afterEach(() => vi.restoreAllMocks());

describe("orThrow", () => {
  it("returns the data when there is no error", () => {
    expect(orThrow({ data: [1, 2], error: null })).toEqual([1, 2]);
  });

  it("returns empty data as is, so no records stay distinct from a failure", () => {
    expect(orThrow({ data: [], error: null })).toEqual([]);
  });

  it("throws a user-safe message and keeps the raw error out of it", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => orThrow({ data: null, error: { message: "relation x does not exist" } })).toThrow("Could not load your data.");
    expect(log).toHaveBeenCalledWith("read failed:", "relation x does not exist");
  });
});
