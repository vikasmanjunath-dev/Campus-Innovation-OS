import { describe, it, expect, beforeEach } from "vitest";
import { rateLimited, _rateLimitSize, _resetRateLimit } from "@/lib/waitlist";

beforeEach(() => _resetRateLimit());

describe("waitlist rate limiter memory", () => {
  it("drops idle clients once the table is full", () => {
    for (let i = 0; i < 1000; i++) rateLimited(`ip-${i}`, 0);
    rateLimited("later", 700_000);
    expect(_rateLimitSize()).toBe(1);
  });

  it("keeps clients still inside their window", () => {
    for (let i = 0; i < 1000; i++) rateLimited(`ip-${i}`, 0);
    rateLimited("soon", 1_000);
    expect(_rateLimitSize()).toBe(1001);
  });
});
