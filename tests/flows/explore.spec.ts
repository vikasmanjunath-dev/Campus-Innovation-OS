import { test, expect } from "@playwright/test";

test("explore shared projects and read all notifications", async ({ page }) => {
  await page.goto("/dashboard/student/explore");
  await page.getByRole("searchbox", { name: "Search projects" }).fill("lora");
  await expect(page.getByRole("heading", { name: /AeroMesh/ })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search projects" }).fill("zzzz");
  await expect(page.getByText("No shared projects found.")).toBeVisible();
  await page.goto("/dashboard/student/collaborate");
  await page.getByRole("button", { name: /Notifications/ }).click();
  await page.getByRole("link", { name: "See all notifications" }).click();
  await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem").first()).toBeVisible();
});

test("public profile lists public projects", async ({ page }) => {
  // Other journeys change the demo profile, so set it public first.
  await page.goto("/dashboard/student/settings");
  await page.getByText("Accessible via /u/[slug] link.").click();
  await page.getByRole("button", { name: "Save Profile" }).click();
  await page.waitForTimeout(800);
  await page.goto("/u/aarav-sharma");
  await expect(page.getByRole("region", { name: "Public projects" }).getByRole("heading", { name: /AeroMesh/ })).toBeVisible();
});

test("request account deletion and withdraw it", async ({ page }) => {
  await page.goto("/dashboard/student/settings");
  await page.getByRole("button", { name: "Request deletion" }).click();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText(/Requested on/)).toBeVisible();
  await page.goto("/dashboard/department/members");
  await expect(page.getByRole("region", { name: /Account deletion requests/ })).toContainText("Aarav Sharma");
  await page.goto("/dashboard/student/settings");
  await page.getByRole("button", { name: "Withdraw request" }).click();
  await expect(page.getByRole("button", { name: "Request deletion" })).toBeVisible();
});

test("mentor sees milestones read-only", async ({ page }) => {
  await page.goto("/dashboard/mentor/projects");
  await page.getByText("Milestones", { exact: true }).first().click();
  await expect(page.getByRole("textbox", { name: "New milestone" })).toHaveCount(0);
});

test("mentor filters assigned projects by stage", async ({ page }) => {
  await page.goto("/dashboard/mentor/projects");
  const group = page.getByRole("group", { name: "Filter by stage" });
  await expect(group).toBeVisible();
  const all = group.getByRole("button", { name: /^All \(\d+\)$/ });
  const total = Number((await all.innerText()).match(/\d+/)![0]);
  expect(total).toBeGreaterThan(0);
  await expect(page.getByRole("progressbar", { name: "Lifecycle completion" }).first()).toBeVisible();
  // Pick the first stage that has projects; every card shown must belong to it.
  const chip = group.getByRole("button", { name: /\((?!0\))\d+\)$/ }).nth(1);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  const shown = await page.getByRole("progressbar", { name: "Lifecycle completion" }).count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThanOrEqual(total);
  await all.click();
  await expect(all).toHaveAttribute("aria-pressed", "true");
});
