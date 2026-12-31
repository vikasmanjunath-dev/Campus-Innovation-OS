import { test, expect, type Page } from "@playwright/test";

/** A keyboard user reaches every control, in reading order, and can always see where they are. */
declare global {
  interface Window { look: (n: Element | null | undefined) => string }
}
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first();
const SURFACES: [string, string, ((page: Page) => Promise<void>)?][] = [
  ["sign up", "/signup"],
  ["edit profile", "/dashboard/student", (p) => button(p, /Edit profile/i).press("Enter")],
  ["project workspace", "/dashboard/student/projects/mock-project-aeromesh"],
  ["invite teammate", "/dashboard/student/projects/mock-project-aeromesh", (p) => button(p, "Invite Collaborator").press("Enter")],
  ["openings and applications", "/dashboard/student/collaborate"],
  ["publish opening", "/dashboard/student/collaborate", (p) => button(p, "Publish Opportunity").press("Enter")],
  ["apply", "/dashboard/student/collaborate", (p) => button(p, /Apply to Collaborate/).press("Enter")],
  ["profile and settings", "/dashboard/student/settings"],
];

for (const [name, path, open] of SURFACES) {
  test(`${name}: every control is reachable by Tab with a visible focus`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      window.look = (n) => {
        if (!n) return "";
        const s = getComputedStyle(n);
        const ring = s.outlineStyle === "none" ? "" : `${s.outlineWidth} ${s.outlineColor}`;
        return [ring, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.opacity, s.transform].join();
      };
    });
    await page.goto(path);
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);
    await open?.(page);
    await page.waitForTimeout(500);
    // Opening a form with the keyboard must not drop focus back to the top of the page.
    const dropped = !!open && (await page.evaluate(() => document.activeElement === document.body));

    // Start from the top of the document, so the skip link is the first stop.
    await page.evaluate(() => {
      document.body.tabIndex = -1;
      document.body.focus();
      document.body.removeAttribute("tabindex");
    });
    const problems: string[] = [];
    let seen = 0;
    for (let i = 0; i < 250; i++) {
      await page.keyboard.press("Tab");
      const step = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body || el.tagName === "NEXTJS-PORTAL") return null;
        const repeat = el.dataset.tabbed === "1";
        el.dataset.tabbed = "1";
        const label = `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || el.getAttribute("name") || el.id || "").trim().slice(0, 40)}"`;
        const box = el.getBoundingClientRect();
        let opacity = 1;
        for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
        // The ring may sit on the control or on a wrapper styled with focus-within, so keep all three.
        el.dataset.focusedLook = [el, el.parentElement, el.parentElement?.parentElement].map(window.look).join("|");
        return { repeat, label, hidden: box.width < 1 || box.height < 1 || opacity < 0.1 };
      });
      if (!step) { if (seen) break; continue; }
      if (step.repeat) break;
      seen++;
      if (step.hidden) problems.push(`invisible but focusable: ${step.label}`);
    }
    // A control that looks the same focused and unfocused leaves the person lost.
    const unmarked = await page.evaluate(() => {
      (document.activeElement as HTMLElement | null)?.blur();
      return [...document.querySelectorAll<HTMLElement>("[data-focused-look]")]
        .filter((el) => el.checkVisibility() && [el, el.parentElement, el.parentElement?.parentElement].map(window.look).join("|") === el.dataset.focusedLook)
        .map((el) => `no visible focus: ${el.outerHTML.slice(0, 90)}`);
    });
    const unreached = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [role=button], [role=tab], [tabindex]")]
        .filter((el) => !el.dataset.tabbed && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        .filter((el) => !el.matches(":disabled, [tabindex='-1'], input[type=hidden], input[type=radio]") && !el.closest("[inert], nextjs-portal"))
        .map((el) => `unreachable: ${el.outerHTML.slice(0, 90)}`)
    );
    const positive = await page.locator("[tabindex]:not([tabindex='0']):not([tabindex='-1'])").count();
    expect({ dropped, positive, problems: [...problems, ...unmarked, ...unreached] }).toEqual({ dropped: false, positive: 0, problems: [] });
    expect(seen).toBeGreaterThan(3);
  });
}
