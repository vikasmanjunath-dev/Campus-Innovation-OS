import { test, expect } from "@playwright/test";

// Saving the department summary as PDF should give content only: no menus or buttons, nothing wider than A4.
for (const path of ["/dashboard/department", "/dashboard/department/reports", "/u/aarav-sharma"]) {
  test(`print layout of ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 794, height: 1123 }); // A4 at 96 dpi
    await page.goto(path);
    await page.waitForTimeout(1200);
    await page.emulateMedia({ media: "print" });
    const state = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      nav: Array.from(document.querySelectorAll("nav, aside")).filter((e) => (e as HTMLElement).offsetParent !== null || getComputedStyle(e).display !== "none").length,
      buttons: Array.from(document.querySelectorAll("main button")).filter((e) => getComputedStyle(e).display !== "none").length,
      heading: !!document.querySelector("h1"),
    }));
    expect(state.nav).toBe(0);
    expect(state.buttons).toBe(0);
    expect(state.width).toBeLessThanOrEqual(795);
    expect(state.heading).toBe(true);
  });
}
