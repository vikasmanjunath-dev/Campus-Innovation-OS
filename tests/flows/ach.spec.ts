import { test, expect } from "@playwright/test";
test("achievement: submit, mentor verifies, student sees it", async ({ page }) => {
  await page.goto("/dashboard/student/achievements");
  await page.getByRole("button", { name: "Submit New Achievement" }).click();
  const d = page.getByRole("dialog");
  await d.getByLabel(/^Title/).fill("Review flow award");
  await d.getByLabel(/Description/).fill("Won the review flow test round.");
  await d.getByRole("button", { name: /Submit for verification/ }).click();
  await expect(page.getByRole("heading", { name: "Review flow award" })).toBeVisible();
  await page.goto("/dashboard/mentor/queue");
  const card = page.getByRole("heading", { name: "Review flow award" }).locator("xpath=ancestor::div[.//textarea][1]");
  await card.getByLabel(/Feedback for the student/).fill("Certificate checks out.");
  await card.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("Review flow award: verified.")).toBeVisible();
  await page.goto("/dashboard/student/achievements");
  await expect(page.getByText(/Certificate checks out\./)).toBeVisible();
});
for (const [w, scheme] of [[1280, "light"], [375, "dark"]] as const) {
  test(`landing pitch ${w}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("mode", "calm"));
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: w, height: 860 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Turn student ideas into faculty-verified impact." })).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
