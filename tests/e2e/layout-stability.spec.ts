import { test, expect } from "@playwright/test";

/** Content that arrives late must not push down what a person is already reading. */
const PAGES = ["/dashboard/student/collaborate", "/dashboard/student/settings", "/dashboard/mentor", "/dashboard/mentor/queue", "/dashboard/department", "/dashboard/department/members"];

for (const path of PAGES) {
  test(`${path} does not jump while loading on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 823 });
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) w.shift += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    // 0.1 is the usual "good" limit for cumulative layout shift.
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1);
  });
}
