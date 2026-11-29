import { test, expect } from "@playwright/test";

test("a platform admin sets the sign-up domain and sees mistakes", async ({ page }) => {
  await page.goto("/dashboard/admin");
  const domains = page.getByLabel("Allowed sign-up email domains");
  await domains.fill("not a domain");
  await page.getByRole("button", { name: "Update institution" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "college.edu" })).toBeVisible();
  await domains.fill("@College.edu");
  await page.getByRole("button", { name: "Update institution" }).click();
  await expect(page.getByText("Institution saved.")).toBeVisible();
  await page.reload();
  await expect(domains).toHaveValue("college.edu");
});
