import { test, expect } from "@playwright/test";

test("close an opportunity and cancel an invitation", async ({ page }) => {
  await page.goto("/dashboard/student/collaborate");
  const mine = page.getByRole("region", { name: "Your open opportunities" });
  await expect(mine.getByRole("listitem").first()).toBeVisible();
  const before = await mine.getByRole("listitem").count();
  await mine.getByRole("button", { name: "Close", exact: true }).last().click();
  await mine.getByRole("button", { name: "Close it" }).click();
  await expect(mine.getByRole("listitem")).toHaveCount(before - 1);

  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  const cancels = page.getByRole("button", { name: "Cancel invite" });
  await expect(cancels.first()).toBeVisible();
  const count = await cancels.count();
  await cancels.first().click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(cancels).toHaveCount(count - 1);
});

test("withdraw and resubmit an achievement; delete a draft", async ({ page }) => {
  await page.goto("/dashboard/student/achievements");
  await page.getByRole("button", { name: "Submit New Achievement" }).click();
  const d = page.getByRole("dialog");
  await d.getByLabel(/^Title/).fill("Withdrawable award");
  await d.getByLabel(/Description/).fill("A description that will be revised.");
  await d.getByRole("button", { name: /Submit for verification/ }).click();
  await expect(page.getByRole("heading", { name: "Withdrawable award" })).toBeVisible();
  await page.getByRole("button", { name: "Withdraw", exact: true }).first().click();
  await page.getByRole("button", { name: "Withdraw it" }).click();
  await page.getByRole("button", { name: "Revise and resubmit" }).first().click();
  await page.getByRole("textbox", { name: "Revised description" }).fill("A clearer description of the award.");
  await page.getByRole("button", { name: "Send for review" }).click();
  await expect(page.getByText("A clearer description of the award.")).toBeVisible();

  await page.goto("/dashboard/student/projects?new=1");
  await d.getByLabel(/Project title/).fill("Disposable Draft");
  await d.getByLabel(/Problem you are solving/).fill("This draft exists only to be deleted.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByLabel(/Your solution/).fill("Delete it again from the project page.");
  await d.getByRole("button", { name: "Continue" }).click();
  await d.getByRole("button", { name: "Save as draft" }).click();
  await page.getByRole("button", { name: "Delete draft" }).click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page).toHaveURL(/student\/projects$/);
  await expect(page.getByText("Disposable Draft")).toHaveCount(0);
});
