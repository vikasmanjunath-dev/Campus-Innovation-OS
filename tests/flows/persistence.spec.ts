import { test, expect } from "@playwright/test";

test("drafts, finished tips and the theme survive a reload", async ({ page }) => {
  await page.goto("/dashboard/student/projects?new=1");
  const title = page.getByRole("dialog").getByLabel(/Project title/);
  await title.fill("Autosaved title");
  await expect(page.getByText("Draft saved on this device")).toBeVisible();
  await page.reload();
  await expect(title).toHaveValue("Autosaved title");

  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await page.getByRole("button", { name: "Mark tip complete" }).first().click();
  const done = page.getByRole("button", { name: "Mark tip incomplete" });
  const count = await done.count();
  await page.reload();
  await expect(done).toHaveCount(count);

  await page.evaluate(() => localStorage.setItem("cios-theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});
