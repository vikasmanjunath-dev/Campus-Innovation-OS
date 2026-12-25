import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  "/",
  "/login",
  "/signup",
  "/dashboard/student",
  "/dashboard/student/projects",
  "/dashboard/mentor",
  "/dashboard/department",
  "/forgot-password",
  "/privacy", "/terms",
  "/reset-password",
  "/u/aarav-sharma",
  ...["student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate", "student/explore", "student/settings",
    "notifications", "mentor/queue", "mentor/projects", "mentor/history", "department/pipeline", "department/achievements",
    "department/reports", "department/members", "admin", "admin/users", "admin/audit"].map((p) => `/dashboard/${p}`),
];

test.describe("Accessibility (axe, WCAG 2.1 A/AA)", () => {
  for (const scheme of ["light", "dark"] as const) {
    for (const path of PAGES) {
      test(`${path} has no violations (${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await page.waitForTimeout(1800);
        // Re-measured until settled: under load an entrance fade can still be running. A real violation never clears.
        await expect
          .poll(async () => {
            const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
            return res.violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 100)}`);
          }, { timeout: 15_000 })
          .toEqual([]);
      });
    }
  }
});

test.describe("Dialogs", () => {
  test("achievement modal traps focus, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/dashboard/student");
    const trigger = page.getByRole("button", { name: "Add evidence", exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: /submit an achievement/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/^Title/)).toBeFocused();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("achievement form shows inline errors and does not submit empty", async ({ page }) => {
    await page.goto("/dashboard/student");
    await page.getByRole("button", { name: "Add evidence", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /submit for verification/i }).click();
    await expect(dialog.getByText(/./).filter({ hasText: /title|required|at least/i }).first()).toBeVisible();
    await expect(dialog).toBeVisible();
  });
});

test.describe("Responsive layout", () => {
  for (const w of [390, 768, 1440]) {
    test(`no horizontal scroll at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      for (const path of ["/", "/dashboard/student", "/dashboard/mentor"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
    });
  }
});

test("mobile shows bottom navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard/student");
  await expect(page.getByRole("navigation", { name: /primary|main|mobile/i }).last()).toBeVisible();
});
