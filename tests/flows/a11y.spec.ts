import { test, expect } from "@playwright/test";

const PAGES = [
  "/login", "/signup", "/forgot-password", "/reset-password", "/u/aarav-sharma",
  ...["student", "student/projects", "student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate", "student/settings",
    "mentor", "mentor/queue", "mentor/projects", "mentor/history",
    "department", "department/pipeline", "department/achievements", "department/reports", "department/members",
    "admin", "admin/users", "admin/audit", "notifications", "student/explore", "student/deadlines"].map((p) => `/dashboard/${p}`),
];

// Basics that need no extra library: names on controls, alt text, one main heading, no duplicate ids.
test("pages meet basic accessibility rules", async ({ page }) => {
  test.setTimeout(180_000);
  const findings: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForTimeout(900);
    const problems = await page.evaluate(() => {
      const out: string[] = [];
      const visible = (e: Element) => !!(e as HTMLElement).offsetParent && !e.closest("[aria-hidden='true']");
      const name = (e: Element) => {
        const el = e as HTMLInputElement;
        const by = el.getAttribute("aria-labelledby")?.split(" ").map((id) => document.getElementById(id)?.textContent).join("");
        return (el.getAttribute("aria-label") || by || Array.from(el.labels ?? []).map((l) => l.textContent).join("") || el.textContent || el.getAttribute("title") || el.querySelector("img")?.alt || "").trim();
      };
      document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea").forEach((e) => {
        if (visible(e) && !name(e)) out.push(`no name: ${e.outerHTML.slice(0, 90)}`);
      });
      document.querySelectorAll("img:not([alt])").forEach((e) => out.push(`no alt: ${e.outerHTML.slice(0, 90)}`));
      const h1 = Array.from(document.querySelectorAll("h1")).filter(visible).length;
      if (h1 !== 1) out.push(`h1 count ${h1}`);
      const ids = Array.from(document.querySelectorAll("[id]")).map((e) => e.id);
      const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
      if (dup.length) out.push(`duplicate ids: ${dup.slice(0, 3).join(",")}`);
      return out;
    });
    findings.push(...problems.slice(0, 4).map((p) => `${path} ${p}`));
  }
  expect(findings).toEqual([]);
});
