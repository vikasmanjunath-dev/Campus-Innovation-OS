import { test, expect } from "@playwright/test";

test("the draft notice can be read before creating an account and from settings", async ({ page, context }) => {
  for (const from of ["/signup", "/dashboard/student/settings"]) {
    await page.goto(from);
    await expect(page.getByRole("link", { name: "Terms of use (draft)" })).toHaveAttribute("href", "/terms");
    const popup = from === "/signup" ? context.waitForEvent("page") : null;
    await page.getByRole("link", { name: "Privacy notice (draft)" }).click();
    const notice = popup ? await popup : page;
    await expect(notice.getByRole("heading", { level: 1, name: "Privacy notice" })).toBeVisible();
    await expect(notice.getByRole("note")).toContainText("Draft");
  }
});
