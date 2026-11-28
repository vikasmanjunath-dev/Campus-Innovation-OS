import { describe, expect, it, vi } from "vitest";
import { saveSignup } from "@/lib/waitlist";
import { POST } from "@/app/api/waitlist/route";

vi.mock("@/lib/waitlist", async (original) => ({ ...(await original<object>()), saveSignup: vi.fn() }));

const post = () =>
  POST(new Request("http://x/api/waitlist", { method: "POST", body: JSON.stringify({ email: "a@b.co", role: "student" }) }));

describe("waitlist route", () => {
  it("refuses an oversized body without saving it", async () => {
    const big = new Request("http://x/api/waitlist", { method: "POST", body: JSON.stringify({ email: "a@b.co", role: "student", college: "x".repeat(5000) }) });
    expect((await POST(big)).status).toBe(413);
    expect(saveSignup).not.toHaveBeenCalled();
  });

  it("reports the database cap as 429 and other failures as 500", async () => {
    vi.mocked(saveSignup).mockRejectedValueOnce(new Error("Too many sign-ups right now. Try again in an hour."));
    expect((await post()).status).toBe(429);
    vi.mocked(saveSignup).mockRejectedValueOnce(new Error("connection refused"));
    expect((await post()).status).toBe(500);
  });
});
