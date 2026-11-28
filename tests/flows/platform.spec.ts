import { test, expect } from "@playwright/test";

test("owner accepts an application", async ({ page }) => {
  await page.goto("/dashboard/student/collaborate");
  await expect(page.getByText(/Applications to review/)).toBeVisible();
  await page.getByRole("button", { name: "Accept", exact: true }).first().click();
  await expect(page.getByText("Applicant added to your team.")).toBeVisible();
  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await expect(page.getByText("Vikram Rathi").first()).toBeVisible();
});

test("approve a member and see it in the audit log", async ({ page }) => {
  await page.goto("/dashboard/department/members");
  await page.getByRole("button", { name: "Approve" }).first().click();
  await expect(page.getByText("1 awaiting approval", { exact: false })).toBeVisible();
  await page.goto("/dashboard/admin/audit");
  await expect(page.getByText("MEMBERSHIP_ACTIVE")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toMatch(/^audit_log_.*\.csv$/);
});

test("notifications open and clear; mobile fits", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ["/dashboard/student/collaborate", "/dashboard/department/members"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  }
  await page.getByRole("button", { name: /Notifications/ }).click();
  await expect(page.getByText("AeroMesh: stage request verified")).toBeVisible();
  const box = await page.getByRole("link", { name: /stage request verified/ }).boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});
