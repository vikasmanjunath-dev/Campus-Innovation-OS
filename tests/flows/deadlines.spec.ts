import { test, expect } from "@playwright/test";

test("a dated milestone reaches the deadline planner and exports", async ({ page }) => {
  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await page.getByRole("textbox", { name: "New milestone" }).fill("Planner flow check");
  await page.getByLabel("Due date").fill("2099-03-04");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Planner flow check")).toBeVisible();

  await page.goto("/dashboard/student/deadlines");
  await expect(page.getByRole("region", { name: "Later" })).toContainText("Planner flow check");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Add to calendar (.ics)" }).click();
  expect((await download).suggestedFilename()).toBe("deadlines.ics");
});
