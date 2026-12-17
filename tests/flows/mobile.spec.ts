import { test, expect } from "@playwright/test";

const PAGES = [
  "/", "/login", "/signup", "/forgot-password", "/privacy", "/terms", "/reset-password", "/u/aarav-sharma",
  ...["student", "student/projects", "student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate",
    "student/explore", "student/settings", "notifications", "mentor", "mentor/queue", "mentor/projects", "mentor/history",
    "department", "department/pipeline", "department/achievements", "department/reports", "department/members",
    "admin", "admin/users", "admin/audit"].map((p) => `/dashboard/${p}`),
];

test("no page scrolls sideways at 375px", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 375, height: 800 });
  const wide: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForTimeout(900);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (extra > 0) {
      const culprit = await page.evaluate(() => {
        const el = Array.from(document.querySelectorAll("body *")).find(
          (e) => e.getBoundingClientRect().right > window.innerWidth + 1 && !e.closest(".overflow-x-auto")
        );
        return el ? `${el.tagName} ${String(el.className).slice(0, 80)}` : "";
      });
      wide.push(`${path} +${extra}px ${culprit}`);
    }
  }
  expect(wide).toEqual([]);
});
