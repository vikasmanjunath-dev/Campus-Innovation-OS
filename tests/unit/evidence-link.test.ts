import { describe, expect, it, vi } from "vitest";
import { getAuthorizedPrivateEvidenceAction } from "@/lib/mentor/actions";

const createSignedUrl = vi.fn();
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u" } } }) },
    storage: { from: () => ({ createSignedUrl }) },
  }),
}));

describe("live evidence links", () => {
  it("never invents a link when storage refuses", async () => {
    createSignedUrl.mockResolvedValueOnce({ data: null, error: { message: "denied" } });
    expect(await getAuthorizedPrivateEvidenceAction("other/file.pdf")).toEqual({ signedUrl: null, error: "You cannot open this file." });
    createSignedUrl.mockRejectedValueOnce(new Error("offline"));
    expect((await getAuthorizedPrivateEvidenceAction("a/b.pdf")).signedUrl).toBeNull();
  });
});
