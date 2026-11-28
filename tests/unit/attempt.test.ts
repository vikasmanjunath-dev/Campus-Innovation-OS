import { describe, expect, it } from "vitest";
import { attempt } from "@/lib/attempt";

describe("attempt", () => {
  it("passes results through and turns a thrown call into a failed result", async () => {
    expect(await attempt(async () => ({ success: true }))).toEqual({ success: true });
    const failed = await attempt(async (): Promise<{ success: boolean }> => {
      throw new Error("fetch failed");
    });
    expect(failed).toMatchObject({ success: false, error: expect.stringContaining("Could not reach") });
  });
});
