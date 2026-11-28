import { test, expect } from "@playwright/test";

test("pages raise no Content-Security-Policy violations", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => {
    if (/Content.Security.Policy/i.test(m.text())) violations.push(`${page.url()} ${m.text().slice(0, 200)}`);
  });
  for (const path of ["/", "/for/student", "/login", "/dashboard/student", "/dashboard/department", "/u/aarav-sharma"]) {
    const response = await page.goto(path);
    expect(response?.headers()["content-security-policy-report-only"]).toContain("default-src 'self'");
    await page.waitForTimeout(1500);
  }
  expect(violations).toEqual([]);
});
