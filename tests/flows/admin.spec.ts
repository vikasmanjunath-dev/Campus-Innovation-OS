import { test, expect } from "@playwright/test";

test("change a role and rename a department", async ({ page }) => {
  await page.goto("/dashboard/admin/users");
  await page.getByLabel("Role of Sneha Patel").selectOption("mentor");
  await expect(page.getByLabel("Role of Sneha Patel")).toHaveValue("mentor");
  await page.goto("/dashboard/admin/audit");
  await expect(page.getByText("MEMBERSHIP_ROLE_ASSIGNED").first()).toBeVisible();
  await page.goto("/dashboard/admin");
  await page.getByRole("button", { name: /^Rename/ }).click();
  await page.getByLabel("Department name").fill("Computing and Engineering");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("list", { name: "Departments" })).toContainText("Computing and Engineering");
});

test("save a draft, submit it, and download my data", async ({ page }) => {
  await page.goto("/dashboard/student/projects?new=1");
  const d = page.getByRole("dialog");
  await d.getByLabel(/Project title/).fill("Draft Journey Project");
  await d.getByLabel(/Problem you are solving/).fill("Students cannot save unfinished project ideas.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByLabel(/Your solution/).fill("A draft state that is submitted when the team is ready.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByRole("button", { name: "Save as draft" }).click();
  await page.getByRole("button", { name: "Submit project" }).click();
  await expect(page.getByRole("button", { name: "Submit project" })).toHaveCount(0);

  await page.goto("/dashboard/student/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  expect((await download).suggestedFilename()).toMatch(/^my-campus-data-.*\.json$/);
});

test("reassign a mentor from the pipeline", async ({ page }) => {
  await page.goto("/dashboard/department/pipeline");
  const row = page.getByRole("row", { name: /BioSync/ });
  await row.getByRole("combobox").selectOption({ label: "Prof. Sunita Rao" });
  await expect(row.locator("span", { hasText: "Prof. Sunita Rao" })).toBeVisible();
});

test("a department with members cannot be deleted", async ({ page }) => {
  await page.goto("/dashboard/admin");
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete department" }).click();
  await expect(page.getByText("This department still has members or records")).toBeVisible();
});

test("search the roster and read the monthly trend", async ({ page }) => {
  await page.goto("/dashboard/department/members");
  // Retried: a fill typed before the page hydrates is lost (seen on WebKit).
  await expect(async () => {
    await page.getByRole("searchbox", { name: "Search members" }).fill("");
    await page.getByRole("searchbox", { name: "Search members" }).fill("vikram");
    await expect(page.getByText("Aarav Sharma", { exact: true })).toHaveCount(0, { timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("listitem").filter({ hasText: "Vikram Rathi" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search members" }).fill("nobody");
  await expect(page.getByText("No members match.")).toBeVisible();
  await page.goto("/dashboard/department");
  await expect(page.getByRole("table", { name: "Last six months" }).getByRole("row")).toHaveCount(7);
});

test("department sets the evidence requirement students see", async ({ page }) => {
  await page.goto("/dashboard/department/members");
  const text = "Bring a signed letter from one pilot user.";
  for (const stage of ["Prototype", "Validation", "Pilot"]) {
    await page.getByRole("textbox", { name: stage, exact: true }).fill(text);
    await page.getByRole("button", { name: `Save ${stage}` }).click();
    await expect(page.getByText(`${stage} saved.`)).toBeVisible();
  }
  await page.goto("/dashboard/student/projects?new=1");
  const d = page.getByRole("dialog");
  await d.getByLabel(/Project title/).fill("Requirement Check");
  await d.getByLabel(/Problem you are solving/).fill("Students need to know what proof is expected.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByLabel(/Your solution/).fill("Show the department requirement in the request form.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByRole("button", { name: "Create project" }).click();
  await page.getByRole("button", { name: "Request Stage Transition" }).click();
  await expect(d.getByText(text)).toBeVisible();
});

test("pipeline shows stage distribution and filters by stage", async ({ page }) => {
  await page.goto("/dashboard/department/pipeline");
  await expect(page.getByRole("region", { name: "Stage distribution" })).toBeVisible();
  const group = page.getByRole("group", { name: "Filter by stage" });
  const all = group.getByRole("button", { name: /^All \(\d+\)$/ });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  const rowsBefore = await page.locator("tbody tr").count();
  const chip = group.getByRole("button", { name: /\((?!0\))\d+\)$/ }).nth(1);
  const n = Number((await chip.innerText()).match(/\((\d+)\)/)![1]);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("tbody tr")).toHaveCount(n);
  expect(n).toBeLessThanOrEqual(rowsBefore);
});

test("reports page shows the stage snapshot", async ({ page }) => {
  await page.goto("/dashboard/department/reports");
  const snap = page.getByRole("region", { name: "Stage snapshot" });
  await expect(snap).toBeVisible();
  await expect(snap.getByRole("row")).toHaveCount(6);
  await expect(snap.getByRole("rowheader")).toHaveText(["Idea", "Prototype", "Validation", "Pilot", "Launched"]);
  await expect(snap.getByRole("button", { name: /Export CSV/ })).toBeEnabled();
  await expect(page.getByRole("region", { name: "Stage distribution" })).toBeVisible();
});

test("members page shows mentor load by stage", async ({ page }) => {
  await page.goto("/dashboard/department/members");
  const table = page.getByRole("table", { name: /Active projects per mentor/ });
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader")).toHaveText(["Mentor", "Idea", "Prototype", "Validation", "Pilot", "Launched", "Total", "Stalled"]);
  expect(await table.getByRole("rowheader").count()).toBeGreaterThan(0);
});
