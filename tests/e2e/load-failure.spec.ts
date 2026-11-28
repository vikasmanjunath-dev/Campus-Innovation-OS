import { test, expect } from "@playwright/test";

test("a failed background load is shown to the user", async ({ page }) => {
  await page.goto("/dashboard/student/explore");
  await expect(page.getByRole("heading", { name: "Explore projects" })).toBeVisible();
  await page.evaluate(() => void Promise.reject(new Error("simulated load failure")));
  await expect(page.getByRole("alert").filter({ hasText: "could not be loaded" })).toBeVisible();
});
