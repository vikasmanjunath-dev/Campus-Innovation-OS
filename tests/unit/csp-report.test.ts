// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { POST } from "@/app/api/csp-report/route";

const post = (body: BodyInit) => POST(new Request("http://x/api/csp-report", { method: "POST", body }));

describe("CSP report endpoint", () => {
  it("logs a report without its query string", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const res = await post(JSON.stringify({ "csp-report": { "violated-directive": "img-src", "blocked-uri": "https://a.test/p#access_token=2?token=1" } }));
    expect(res.status).toBe(204);
    expect(warn.mock.calls[0]![1]).not.toContain("token");
    warn.mockRestore();
  });
  it("refuses an oversized body, with or without a declared length", async () => {
    expect((await post("x".repeat(5000))).status).toBe(413);
    const stream = new ReadableStream({
      start(c) {
        for (let i = 0; i < 10; i++) c.enqueue(new TextEncoder().encode("y".repeat(1000)));
        c.close();
      },
    });
    const res = await POST(new Request("http://x", { method: "POST", body: stream, duplex: "half" } as RequestInit));
    expect(res.status).toBe(413);
  });
  it("ignores junk", async () => {
    expect((await post("not json")).status).toBe(204);
  });
});
