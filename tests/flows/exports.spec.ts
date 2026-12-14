import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

async function exported(page: Page) {
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export CSV" }).click()]);
  return (await readFile((await file.path())!, "utf8")).split("\r\n");
}

test("the pipeline exports what the search shows", async ({ page }) => {
  await page.goto("/dashboard/department/pipeline");
  await expect(async () => {
    await page.getByLabel("Search projects or leads").fill("");
    await page.getByLabel("Search projects or leads").fill("AeroMesh");
    await expect(page.locator("tbody tr")).toHaveCount(1, { timeout: 1000 });
  }).toPass();
  const lines = await exported(page);
  expect(lines).toHaveLength(2);
  expect(lines[1]).toContain("AeroMesh");
});

test("the stale filter narrows the pipeline", async ({ page }) => {
  await page.goto("/dashboard/department/pipeline");
  const rows = page.locator("tbody tr");
  const all = await rows.count();
  const toggle = page.getByRole("button", { name: /No activity in 30\+ days/ });
  await expect(async () => {
    if ((await toggle.getAttribute("aria-pressed")) !== "true") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
  }).toPass();
  expect(await rows.count()).toBeLessThan(all);
  await expect(rows.first()).toBeVisible();
});

for (const path of ["/dashboard/department/achievements", "/dashboard/mentor/history"]) {
  test(`${path} exports its rows`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Export CSV" })).toBeEnabled();
    expect((await exported(page)).length).toBeGreaterThan(1);
  });
}

test("the public profile link can be copied", async ({ page, context, browserName }) => {
  // Only Chromium lets a test grant and read the clipboard; elsewhere the address may be shown instead.
  const chromium = browserName === "chromium";
  if (chromium) await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/dashboard/student/settings");
  const copy = page.getByRole("button", { name: "Copy profile link" });
  // Only a public profile has a link to share.
  await expect(async () => {
    await page.getByText("Public Profile", { exact: true }).click();
    await expect(copy).toBeVisible({ timeout: 1000 });
  }).toPass();
  await copy.click();
  await expect(page.getByText(chromium ? /Link copied\./ : /Link copied\.|Copy this address: .*\/u\//)).toBeVisible();
  if (chromium) expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("/u/");
});
