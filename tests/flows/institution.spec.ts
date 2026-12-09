import { test, expect } from "@playwright/test";

test("a platform admin sets the sign-up domain and sees mistakes", async ({ page }) => {
  await page.goto("/dashboard/admin");
  const domains = page.getByLabel("Allowed sign-up email domains");
  // Retried: a click before the page hydrates is lost (seen on WebKit).
  await expect(async () => {
    await domains.fill("not a domain");
    await page.getByRole("button", { name: "Update institution" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "college.edu" })).toBeVisible({ timeout: 1500 });
  }).toPass();
  await domains.fill("@College.edu");
  await page.getByRole("button", { name: "Update institution" }).click();
  await expect(page.getByText("Institution saved.")).toBeVisible();
  await page.reload();
  await expect(domains).toHaveValue("college.edu");
});

test("closing public profiles hides them, and reopening restores them", async ({ page }) => {
  const toggle = page.getByLabel("Signed-out visitors may see public profiles and work");
  const save = async () => {
    await page.getByRole("button", { name: "Update institution" }).click();
    await expect(page.getByText("Institution saved.")).toBeVisible();
  };
  // Other journeys may have edited the sample profile, so compare with what it shows now.
  await page.goto("/u/aarav-sharma");
  const name = await page.getByRole("heading", { level: 1 }).innerText();
  await page.goto("/dashboard/admin");
  await toggle.uncheck();
  await save();
  await page.goto("/u/aarav-sharma");
  await expect(page.getByRole("heading", { name })).toHaveCount(0);
  await page.goto("/dashboard/admin");
  await toggle.check();
  await save();
  await page.goto("/u/aarav-sharma");
  await expect(page.getByRole("heading", { name })).toBeVisible();
});
