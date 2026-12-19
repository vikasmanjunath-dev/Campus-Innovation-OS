import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/site", () => ({ isDemoMode: true }));
const remove = vi.fn();
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ storage: { from: () => ({ remove }) } }) }));

import { uploadEvidence, removeEvidence, evidencePath } from "@/lib/evidence-upload";

beforeEach(() => remove.mockReset());

describe("uploadEvidence in demo mode", () => {
  it("stores nothing and returns a path under the folder", async () => {
    const path = await uploadEvidence(new File(["x"], "report.pdf"), "proj-1");
    expect(path).toMatch(/^evidence\/proj-1\/\d+-report\.pdf$/);
  });

  it("replaces unsafe characters in the file name", async () => {
    const path = await uploadEvidence(new File(["x"], "my report (final)/v2.pdf"), "p");
    expect(path).not.toMatch(/[ ()]/);
    expect(path.split("/").length).toBe(3);
  });
});

describe("removeEvidence", () => {
  it("does nothing in demo mode", async () => {
    await removeEvidence(["a"]);
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("evidencePath", () => {
  it("prefixes the folder and a timestamp", () => {
    expect(evidencePath("f", "a.png")).toMatch(/^evidence\/f\/\d+-a\.png$/);
  });
});
