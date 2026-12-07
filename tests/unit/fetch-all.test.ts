import { describe, it, expect } from "vitest";
import { fetchAll, fetchAllByIds } from "@/lib/supabase/fetch-all";

// A table that, like Supabase, never returns more than 1000 rows at once.
const table = (size: number) => async (from: number, to: number) => ({
  data: Array.from({ length: Math.max(0, Math.min(to + 1, size, from + 1000) - from) }, (_, i) => from + i),
  error: null,
});

describe("reading past the row limit", () => {
  it.each([0, 999, 1000, 2500])("returns all %i rows", async (size) => {
    expect(await fetchAll(table(size))).toHaveLength(size);
  });
  it("honours a maximum", async () => {
    expect(await fetchAll(table(9000), 5000)).toHaveLength(5000);
  });
  it("splits long id lists", async () => {
    const seen: number[] = [];
    await fetchAllByIds(Array.from({ length: 250 }, String), async (chunk) => (seen.push(chunk.length), { data: [], error: null }));
    expect(seen).toEqual([100, 100, 50]);
  });
  it("fails loudly instead of returning part of the data", async () => {
    await expect(fetchAll(async () => ({ data: null, error: { message: "boom" } }))).rejects.toThrow("boom");
  });
});
