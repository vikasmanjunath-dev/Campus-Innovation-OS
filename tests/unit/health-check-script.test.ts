// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { check } from "../../scripts/health-check.mjs";

function serve(status: number, body: string): Promise<{ server: Server; base: string }> {
  const server = createServer((_req, res) => {
    res.statusCode = status;
    res.setHeader("content-type", "application/json");
    res.end(body);
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve({ server, base: `http://127.0.0.1:${(server.address() as AddressInfo).port}` })),
  );
}

let up: Awaited<ReturnType<typeof serve>>;
let down: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  up = await serve(200, '{"ok":true}');
  down = await serve(503, '{"ok":false}');
});
afterAll(() => {
  up.server.close();
  down.server.close();
});

describe("health-check script", () => {
  it("passes on 200 with ok", async () => {
    expect((await check(up.base)).ok).toBe(true);
  });
  it("fails on 503", async () => {
    const r = await check(down.base);
    expect(r).toMatchObject({ ok: false, status: 503 });
  });
  it("fails when nothing listens", async () => {
    expect((await check("http://127.0.0.1:1", 3000, 1000)).ok).toBe(false);
  });
  it("fails when the reply is slower than the limit", async () => {
    const r = await check(up.base, -1);
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/slow/);
  });
});
