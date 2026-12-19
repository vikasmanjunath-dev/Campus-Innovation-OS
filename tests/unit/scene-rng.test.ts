import { describe, it, expect } from "vitest";
import { rng } from "@/lib/scene/nodes";

describe("rng (mulberry32)", () => {
  it("is deterministic for a seed, so the constellation never reshuffles", () => {
    const a = rng(20261124);
    const b = rng(20261124);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });

  it("differs between seeds", () => {
    expect(rng(1)()).not.toBe(rng(2)());
  });

  it("stays in [0, 1) over many draws", () => {
    const r = rng(7);
    for (let i = 0; i < 5000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("is roughly uniform", () => {
    const r = rng(42);
    const n = 20000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += r();
    expect(sum / n).toBeGreaterThan(0.48);
    expect(sum / n).toBeLessThan(0.52);
  });
});
