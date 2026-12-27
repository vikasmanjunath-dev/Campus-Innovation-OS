import { test, expect } from "@playwright/test";

const PAGES = [
  "/login", "/signup", "/forgot-password", "/u/aarav-sharma",
  ...["student", "student/projects", "student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate", "student/settings",
    "mentor", "mentor/queue", "mentor/projects", "mentor/history",
    "department", "department/pipeline", "department/achievements", "department/reports", "department/members",
    "admin", "admin/users", "admin/audit", "notifications", "student/explore", "student/deadlines"].map((p) => `/dashboard/${p}`),
];

// WCAG 2.2 criterion 2.5.8: pointer targets are at least 24 x 24 CSS px. Links inside running text are exempt.
test("pointer targets are at least 24 px", async ({ page }) => {
  test.setTimeout(180_000);
  const findings: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForTimeout(900);
    const small = await page.evaluate(() => {
      const out: string[] = [];
      document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab]").forEach((e) => {
        const el = e as HTMLElement;
        if (!el.offsetParent || el.closest("[aria-hidden='true']")) return;
        const cs = getComputedStyle(el);
        if (el.tagName === "A" && cs.display === "inline") return;
        if (el.classList.contains("sr-only")) return; // visually hidden; its label is the target
        let r = el.getBoundingClientRect();
        const label = (el as HTMLInputElement).labels?.[0]?.getBoundingClientRect();
        if (label && label.width * label.height > r.width * r.height) r = label;
        if (r.width < 23.5 || r.height < 23.5) out.push(`${Math.round(r.width)}x${Math.round(r.height)} ${el.outerHTML.slice(0, 80)}`);
      });
      return out;
    });
    findings.push(...small.slice(0, 3).map((s) => `${path} ${s}`));
  }
  expect(findings).toEqual([]);
});
