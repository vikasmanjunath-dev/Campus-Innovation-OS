import { describe, expect, it, vi } from "vitest";
import { getAuthorizedEvidenceSignedUrl } from "@/lib/profile/actions";

let row: { storage_path: string } | null = null;
let signed: { data: { signedUrl: string } | null; error: unknown } = { data: null, error: null };
const sign = vi.fn(async () => signed);
const tables: string[] = [];

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    // A teammate: signed in, not the uploader, no mentor or administrator role.
    auth: { getUser: async () => ({ data: { user: { id: "teammate" } } }) },
    from: (table: string) => {
      tables.push(table);
      const query: any = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: row, error: null }) };
      return query;
    },
    storage: { from: () => ({ createSignedUrl: sign }) },
  }),
}));

describe("opening evidence, live", () => {
  it("gives a teammate the link when the database lets them see the file", async () => {
    row = { storage_path: "owner/projects/demo.pdf" };
    signed = { data: { signedUrl: "https://files.example/demo" }, error: null };
    expect(await getAuthorizedEvidenceSignedUrl("f1")).toEqual({ signedUrl: "https://files.example/demo" });
    expect(tables).toEqual(["evidence_files"]);
  });

  it("asks for no link when row security hides the file", async () => {
    row = null;
    sign.mockClear();
    expect((await getAuthorizedEvidenceSignedUrl("f1")).error).toBe("Evidence file not found");
    expect(sign).not.toHaveBeenCalled();
  });

  it("reports a refusal from storage", async () => {
    row = { storage_path: "owner/x.pdf" };
    signed = { data: null, error: { message: "denied" } };
    expect((await getAuthorizedEvidenceSignedUrl("f1")).error).toBe("You cannot open this file.");
  });
});
