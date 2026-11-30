import { test, expect } from "@playwright/test";

// Run with CSP_ENFORCE=true (build and test) to check the pages under the enforced policy.
const header = process.env.CSP_ENFORCE === "true" ? "content-security-policy" : "content-security-policy-report-only";

test("pages raise no Content-Security-Policy violations", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => {
    if (/Content.Security.Policy/i.test(m.text())) violations.push(`${page.url()} ${m.text().slice(0, 200)}`);
  });
  for (const path of ["/", "/for/student", "/architecture", "/login", "/dashboard/student", "/dashboard/department", "/u/aarav-sharma"]) {
    const response = await page.goto(path);
    expect(response?.headers()[header]).toContain("default-src 'self'");
    await page.waitForTimeout(1500);
  }
  expect(violations).toEqual([]);
});
