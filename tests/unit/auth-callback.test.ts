import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const exchange = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ auth: { exchangeCodeForSession: exchange } }) }));

import { GET } from "@/app/auth/callback/route";

const go = async (query: string) => new URL((await GET(new NextRequest(`https://app.test/auth/callback${query}`))).headers.get("location")!);

describe("emailed sign-in links", () => {
  beforeEach(() => {
    exchange.mockReset();
    exchange.mockResolvedValue({ error: null });
  });

  it("continues to the requested in-app page", async () => {
    expect((await go("?code=abc&next=/reset-password")).pathname).toBe("/reset-password");
    expect(exchange).toHaveBeenCalledWith("abc");
  });

  it.each(["https://evil.test", "//evil.test", "/dashboard/../login"])("never redirects off the dashboard for %s", async (next) => {
    const to = await go(`?code=abc&next=${encodeURIComponent(next)}`);
    expect(to.origin).toBe("https://app.test");
    expect(to.pathname).toBe("/dashboard/student");
  });

  it.each(["", "?next=/reset-password"])("says the link failed when there is no code (%s)", async (query) => {
    const to = await go(query);
    expect(to.pathname + to.search).toBe("/verify-email?error=invalid_token");
    expect(exchange).not.toHaveBeenCalled();
  });

  it("says the link failed when the code is refused", async () => {
    exchange.mockResolvedValue({ error: { message: "expired" } });
    expect((await go("?code=old")).search).toBe("?error=invalid_token");
  });
});
