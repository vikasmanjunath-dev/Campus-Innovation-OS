import { test, expect } from "@playwright/test";

const PAGES = [
  "/login", "/signup", "/forgot-password", "/u/aarav-sharma",
  ...["student", "student/projects", "student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate", "student/settings",
    "mentor", "mentor/queue", "mentor/projects", "mentor/history",
    "department", "department/pipeline", "department/achievements", "department/reports", "department/members",
    "admin", "admin/users", "admin/audit", "notifications", "student/explore"].map((p) => `/dashboard/${p}`),
];

// WCAG 1.4.10 reflow: no sideways scrolling at 320 px. WCAG 2.4.7: the focused control shows a ring.
test("every page reflows at 320 px and shows focus", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 640 });
  const findings: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForTimeout(900);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    if (width > 321) findings.push(`${path} scrolls sideways: ${width} px`);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return "none";
        const cs = getComputedStyle(el);
        const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        const shadow = cs.boxShadow !== "none";
        return outline || shadow ? "" : el.outerHTML.slice(0, 80);
      });
      if (ring && ring !== "none") { findings.push(`${path} no focus ring: ${ring}`); break; }
    }
  }
  expect(findings).toEqual([]);
});
