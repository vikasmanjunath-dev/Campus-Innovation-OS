import { test, expect } from "@playwright/test";

// A list with nothing to show must say so and say what to do, not render a blank area.
// The search is retried because a fill typed before the page hydrates is lost (seen on WebKit).
test("department pipeline explains an empty result", async ({ page }) => {
  await page.goto("/dashboard/department/pipeline");
  await expect(async () => {
    await page.getByLabel("Search projects or leads").fill("");
    await page.getByLabel("Search projects or leads").fill("zzzz-no-such-project");
    await expect(page.getByText("No projects match")).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test("department achievements explains an empty result", async ({ page }) => {
  await page.goto("/dashboard/department/achievements");
  await expect(async () => {
    await page.getByLabel("Search credentials, students, types").fill("");
    await page.getByLabel("Search credentials, students, types").fill("zzzz-no-such-credential");
    await expect(page.getByRole("heading", { name: "No achievements to show" })).toBeVisible({ timeout: 1000 });
  }).toPass();
});
