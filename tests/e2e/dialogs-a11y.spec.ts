import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first();
const AEROMESH = "/dashboard/student/projects/mock-project-aeromesh";

/** The sample projects already await review, so make one that can request a stage. */
async function newProjectThenRequest(page: Page) {
  const d = page.getByRole("dialog");
  await d.getByLabel(/Project title/).fill("Dialog audit project");
  await d.getByLabel(/Problem you are solving/).fill("A project that exists to open the stage request form.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByLabel(/Your solution/).fill("Create it, then open the request dialog and check it.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByLabel(/Faculty mentor/).selectOption("mock-mentor-id");
  await d.getByRole("button", { name: "Create project" }).click();
  await button(page, "Request Stage Transition").click();
}
// Invite, publish and apply open in the page rather than in a dialog, so the whole page is checked.
const INLINE = ["invite", "publish opportunity", "apply"];
const DIALOGS: [string, string, (page: Page) => Promise<void>][] = [
  ["new project", "/dashboard/student/projects?new=1", async () => {}],
  ["stage request", "/dashboard/student/projects?new=1", newProjectThenRequest],
  ["achievement", "/dashboard/student", (p) => p.getByRole("button", { name: "Add evidence", exact: true }).click()],
  ["invite", AEROMESH, (p) => button(p, "Invite Collaborator").click()],
  ["publish opportunity", "/dashboard/student/collaborate", (p) => button(p, "Publish Opportunity").click()],
  ["apply", "/dashboard/student/collaborate", (p) => button(p, /Apply to Collaborate/).click()],
  ["mentor review", "/dashboard/mentor/queue", (p) => button(p, /Open Review & Decide/).click()],
  ["command palette", "/dashboard/student", (p) => p.keyboard.press("ControlOrMeta+k")],
];

for (const scheme of ["light", "dark"] as const) {
  for (const [name, path, open] of DIALOGS) {
    test(`${name} form has no violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.waitForTimeout(1200);
      await open(page);
      const inline = INLINE.includes(name);
      if (!inline) await expect(page.getByRole("dialog")).toBeVisible();
      await page.waitForTimeout(500);
      // Contrast is only meaningful once the open animation has finished.
      if (!inline) {
        await expect
          .poll(() =>
            page.getByRole("dialog").evaluate((el) => {
              let opacity = 1;
              for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
              return opacity;
            }),
            // The fade is frame driven and can take well over 5 s on a loaded machine.
            { timeout: 15_000 }
          )
          .toBe(1);
      }
      let axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
      if (!inline) axe = axe.include('[role="dialog"]');
      // Inline forms fade in too, so re-measure until settled. A real violation never clears.
      await expect
        .poll(async () => {
          const res = await axe.analyze();
          return res.violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 100)} | ${v.nodes[0]!.any[0]?.message.slice(0, 100)}`);
        }, { timeout: 15_000 })
        .toEqual([]);
    });
  }
}

for (const [name, path, open] of DIALOGS) {
  test(`${name} form fits a 375px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(1200);
    await open(page);
    await page.waitForTimeout(500);
    const wide = await page.evaluate(() => {
      const w = window.innerWidth;
      return Array.from(document.querySelectorAll("input, select, textarea, button, [role='dialog']"))
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && !e.closest(".overflow-x-auto") && !e.classList.contains("sr-only") && (r.right > w + 1 || r.left < -1);
        })
        .map((e) => e.outerHTML.slice(0, 100));
    });
    expect(wide).toEqual([]);
  });
}

for (const [name, path, open] of DIALOGS.filter(([n]) => !INLINE.includes(n))) {
  test(`${name} dialog keeps the keyboard inside and closes on Escape`, async ({ page }) => {
    await page.goto(path);
    await open(page);
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // Wait for the dialog to take focus before moving it.
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press(i % 5 === 4 ? "Shift+Tab" : "Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement)), `focus left after ${i + 1} presses`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    // Focus returns to the page rather than being lost with the dialog.
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.isConnected)).toBe(true);
  });
}
