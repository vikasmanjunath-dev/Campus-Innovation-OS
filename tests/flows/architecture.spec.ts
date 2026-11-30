import { test, expect } from "@playwright/test";

test("both architecture diagrams draw without anything from another site", async ({ page }) => {
  const foreign: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith("http") && url.hostname !== "localhost") foreign.push(r.url());
  });
  await page.goto("/architecture");
  await expect(page.getByRole("img", { name: "Simple architecture diagram" }).locator("svg")).toBeVisible();
  await page.getByRole("button", { name: "Technical View" }).click();
  await expect(page.getByRole("img", { name: "Technical architecture diagram" }).locator("svg")).toBeVisible();
  expect(foreign).toEqual([]);
});
