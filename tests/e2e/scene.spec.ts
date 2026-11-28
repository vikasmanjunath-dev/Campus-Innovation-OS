import { test, expect, type Page } from "@playwright/test";

const host = (page: Page) => page.locator("[data-scene-host] canvas");
const stats = (page: Page) => page.evaluate(() => window.__sceneStats ?? null);
const calmPressed = (page: Page) => page.getByRole("button", { name: "Calm", exact: true });
const fullPressed = (page: Page) => page.getByRole("button", { name: "Full", exact: true });

test.describe("3D scene", () => {
  test("loads after the hero, stays inside the draw-call and triangle budget, and moves with scroll", async ({ page }) => {
    await page.goto("/?scene=full&guard=off", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await host(page).count()).toBe(0); // hero text first, 3D chunk later
    await expect(host(page)).toHaveCount(1, { timeout: 15000 });
    await expect(fullPressed(page)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await stats(page))?.frames ?? 0, { timeout: 10000 }).toBeGreaterThan(5);
    let worst = { calls: 0, triangles: 0 };
    for (const id of ["gate-1", "gate-2", "gate-3", "gate-4", "gate-5"]) {
      await page.evaluate((i) => document.getElementById(i)!.scrollIntoView(), id);
      await page.waitForTimeout(700);
      const s = (await stats(page))!;
      worst = { calls: Math.max(worst.calls, s.calls), triangles: Math.max(worst.triangles, s.triangles) };
    }
    expect(worst.calls).toBeLessThanOrEqual(100);
    expect(worst.triangles).toBeLessThanOrEqual(150_000);
    expect(await page.locator("canvas").count()).toBe(1);
  });

  test("main bundle never contains three.js", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const scripts: string[] = [];
    page.on("response", (r) => r.url().endsWith(".js") && scripts.push(r.url()));
    await page.goto("/");
    await page.waitForTimeout(2500);
    expect(scripts.length).toBeGreaterThan(3);
    for (const u of scripts) expect(await (await page.request.get(u)).text(), u).not.toContain("WebGLRenderer");
    expect(await page.locator("canvas").count()).toBe(0);
    await ctx.close();
  });

  test("reduced motion starts in Calm: CSS rings, no canvas, readable and reachable", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status").filter({ hasText: "reduced motion" })).toBeVisible();
    await expect(page.locator(".calm-ring")).toHaveCount(5);
    await page.evaluate(() => document.getElementById("gate-3")!.scrollIntoView());
    await expect(page.locator('.calm-ring[data-active="true"]')).toHaveCount(1);
    expect(await page.locator("canvas").count()).toBe(0);
    await page.getByRole("button", { name: "Full", exact: true }).click();
    await expect(host(page)).toHaveCount(1, { timeout: 15000 }); // the person may opt in
    await calmPressed(page).click();
    await expect(host(page)).toHaveCount(0); // disposed
    expect(await stats(page)).toBeNull();
    await ctx.close();
  });

  test("Skip the 3D goes to the first gate and stays calm", async ({ page }) => {
    await page.goto("/?scene=full&guard=off");
    await page.getByRole("link", { name: "Skip the 3D" }).click();
    await expect(page).toHaveURL(/#gate-1/);
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await expect(host(page)).toHaveCount(0);
    await page.goto("/"); // no ?scene=: the saved choice applies
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(2500);
    expect(await host(page).count()).toBe(0);
  });

  const signals: [string, string, RegExp][] = [
    ["Save-Data", `Object.defineProperty(navigator,'connection',{value:{saveData:true},configurable:true})`, /Data Saver/],
    ["low device memory", `Object.defineProperty(navigator,'deviceMemory',{value:4,configurable:true})`, /limited memory/],
    ["no WebGL 2", `const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}`, /no WebGL 2/],
  ];
  for (const [name, script, note] of signals) {
    test(`starts in Calm on ${name}`, async ({ page }) => {
      await page.addInitScript(script);
      await page.goto("/");
      await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("status").filter({ hasText: note })).toBeVisible();
      expect(await page.locator("canvas").count()).toBe(0);
    });
  }

  test("software GPU starts in Calm", async ({ page }) => {
    await page.goto("/");
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status").filter({ hasText: "graphics chip" })).toBeVisible();
  });

  test("pauses rendering while the tab is hidden and resumes after", async ({ page }) => {
    await page.goto("/?scene=full&guard=off");
    await expect.poll(async () => (await stats(page))?.frames ?? 0, { timeout: 15000 }).toBeGreaterThan(5);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(400);
    const a = (await stats(page))!.frames;
    await page.waitForTimeout(800);
    expect((await stats(page))!.frames).toBe(a);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { get: () => "visible", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(async () => (await stats(page))!.frames, { timeout: 8000 }).toBeGreaterThan(a);
  });

  test("frame guard degrades step by step, ends in Calm, and never restores itself", async ({ page }) => {
    test.setTimeout(90_000);
    // Software GL renders well over 24 ms per frame, which is exactly what the guard must react to.
    await page.goto("/?scene=full");
    await expect(host(page)).toHaveCount(1, { timeout: 15000 });
    await expect(host(page)).toHaveCount(0, { timeout: 70_000 });
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status").filter({ hasText: "paused itself" })).toBeVisible();
    await expect(host(page)).toHaveCount(0);
    await page.waitForTimeout(3000);
    await expect(calmPressed(page)).toHaveAttribute("aria-pressed", "true");
    await fullPressed(page).click(); // only a person can bring it back
    await expect(host(page)).toHaveCount(1, { timeout: 15000 });
  });
});
