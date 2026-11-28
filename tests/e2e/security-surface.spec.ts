import { test, expect } from "@playwright/test";

test("the image optimizer endpoint is not available", async ({ request }) => {
  const response = await request.get("/_next/image?url=%2Ficon.svg&w=64&q=75");
  expect(response.status()).toBe(404);
});

test("framing, plugins and off-site form posts are blocked", async ({ request }) => {
  const header = (await request.get("/login")).headers()["content-security-policy"];
  for (const rule of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
    expect(header).toContain(rule);
  }
});
