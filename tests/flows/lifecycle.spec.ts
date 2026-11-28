import { test, expect } from "@playwright/test";

test("mentor feedback reaches the workspace; archive and restore", async ({ page }) => {
  await page.goto("/dashboard/mentor/projects");
  await page.getByPlaceholder("Search assigned projects...").fill("AeroMesh");
  await page.getByText("Feedback for the team").click();
  const note = `Add a field test log before validation. ${Date.now()}`;
  await page.getByRole("textbox", { name: "Feedback for the team" }).fill(note);
  await page.getByRole("button", { name: "Post feedback" }).click();
  await expect(page.getByText(note)).toBeVisible();
  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await expect(page.getByText(note)).toBeVisible();
  await page.getByRole("button", { name: "Archive project" }).click();
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(page.getByText("This project is archived.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Restore project" }).click();
  await expect(page.getByRole("button", { name: "Archive project" })).toBeVisible();
});
