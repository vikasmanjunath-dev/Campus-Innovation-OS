import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

vi.mock("@/lib/site", () => ({ isDemoMode: true }));
import { saveSignup } from "@/lib/waitlist";

let dir = "";
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "wl-"));
  vi.stubEnv("WAITLIST_FILE", path.join(dir, "w.jsonl"));
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await fs.rm(dir, { recursive: true, force: true });
});

describe("demo waitlist file", () => {
  it("saves once and reports the repeat as a duplicate", async () => {
    expect(await saveSignup({ email: "a@b.co", role: "student" })).toBe("saved");
    expect(await saveSignup({ email: "a@b.co", role: "student" })).toBe("duplicate");
    expect(await saveSignup({ email: "a@b.co", role: "teacher" })).toBe("saved");
  });

  it("survives a damaged, half-written line", async () => {
    await fs.writeFile(path.join(dir, "w.jsonl"), '{"email":"x@y.co"');
    expect(await saveSignup({ email: "a@b.co", role: "student" })).toBe("saved");
    expect(await saveSignup({ email: "a@b.co", role: "student" })).toBe("duplicate");
  });
});
