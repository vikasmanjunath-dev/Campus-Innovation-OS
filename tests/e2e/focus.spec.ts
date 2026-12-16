import { test, expect } from "@playwright/test";

const PAGES = [
  "/login", "/signup", "/forgot-password", "/privacy", "/terms", "/u/aarav-sharma",
  ...["student", "student/projects", "student/projects/mock-project-aeromesh", "student/achievements", "student/collaborate",
    "student/explore", "student/settings", "notifications", "mentor", "mentor/queue", "mentor/projects", "mentor/history",
    "department", "department/pipeline", "department/achievements", "department/reports", "department/members",
    "admin", "admin/users", "admin/audit"].map((p) => `/dashboard/${p}`),
];

// A keyboard user must be able to see where they are: focusing a control has to change how it looks.
for (const path of PAGES) {
  test(`${path} shows where keyboard focus is`, async ({ page }) => {
    test.setTimeout(90_000);
    const missing: string[] = [];
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(900);
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      const bad = await page.evaluate(async () => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body || el.tagName === "NEXTJS-PORTAL") return null;
        // Look at the control and the two boxes around it, with and without focus.
        const look = () =>
          [el, el.parentElement, el.parentElement?.parentElement]
            .map((n) => {
              if (!n) return "";
              const s = getComputedStyle(n);
              const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 ? `${s.outlineColor} ${s.outlineWidth}` : "";
              return [ring, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.opacity, s.transform, s.clipPath, s.width].join("|");
            })
            .join("~");
        const settle = () => new Promise((r) => setTimeout(r, 40));
        await settle();
        const focused = look();
        el.blur();
        await settle();
        const blurred = look();
        el.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
        return focused === blurred ? el.outerHTML.slice(0, 120) : "ok:" + el.outerHTML.slice(0, 80);
      });
      if (bad === null) continue;
      if (seen.has(bad)) continue;
      seen.add(bad);
      if (!bad.startsWith("ok:")) missing.push(bad);
    }
    expect(missing).toEqual([]);
  });
}
