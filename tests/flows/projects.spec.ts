import { test, expect } from "@playwright/test";

const pdf = (name: string) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });

test("edit details and track a milestone", async ({ page }) => {
  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await page.getByRole("button", { name: "Edit details" }).click();
  const d = page.getByRole("dialog");
  await d.getByLabel(/Title/).fill("AeroMesh: Edited Telemetry Network");
  await d.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "AeroMesh: Edited Telemetry Network" })).toBeVisible();
  await page.getByRole("textbox", { name: "New milestone" }).fill("Two node range test");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("checkbox", { name: /Two node range test/ }).check();
  await expect(page.getByText("Milestones (1/1)")).toBeVisible();
  // Restore the sample title for other journeys.
  await page.getByRole("button", { name: "Edit details" }).click();
  await d.getByLabel(/Title/).fill("AeroMesh: Decentralized Drone Telemetry Network");
  await d.getByRole("button", { name: "Save changes" }).click();
});

test("submit an achievement with two files", async ({ page }) => {
  await page.goto("/dashboard/student/achievements");
  await page.getByRole("button", { name: "Submit New Achievement" }).click();
  const d = page.getByRole("dialog");
  await d.getByLabel(/^Title/).fill("Two file award");
  await d.getByLabel(/Description/).fill("Certificate and score sheet attached.");
  await d.locator('input[type="file"]').first().setInputFiles(pdf("certificate.pdf"));
  await d.locator('input[type="file"]').last().setInputFiles(pdf("scores.pdf"));
  await d.getByRole("button", { name: /Submit for verification/ }).click();
  await expect(page.getByRole("heading", { name: "Two file award" })).toBeVisible();
  await expect(page.getByText("scores.pdf")).toBeVisible();
});

test("an overdue milestone shows on the student dashboard", async ({ page }) => {
  await page.goto("/dashboard/student/projects");
  await page.getByRole("link", { name: /AeroMesh/ }).first().click();
  const box = page.getByRole("textbox", { name: "New milestone" });
  await expect(async () => {
    await box.fill("");
    await box.fill("Overdue flight test");
    await page.getByLabel("Due date").fill("2026-01-15");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByText("Overdue flight test").first()).toBeVisible({ timeout: 1500 });
  }).toPass();
  await page.goto("/dashboard/student");
  const card = page.getByRole("link", { name: /Overdue flight test/ });
  await expect(card).toBeVisible();
  await expect(page.getByText("Overdue · 15 Jan 2026")).toBeVisible();
});

test("a project page shows its lifecycle progress", async ({ page }) => {
  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  const progress = page.getByRole("region", { name: "Stage progress" });
  await expect(progress).toBeVisible();
  await expect(progress.getByText(/% of the lifecycle complete/)).toBeVisible();
  await expect(progress.locator("[aria-current=step]")).toHaveCount(1);
});
