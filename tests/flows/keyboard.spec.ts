import { test, expect, type Locator, type Page } from "@playwright/test";

/** Press Tab until `target` has focus; fails if it cannot be reached. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let i = 0; i < 90; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`not reachable by Tab: ${target}`);
}
const press = async (page: Page, target: Locator, key = "Enter") => {
  await tabTo(page, target);
  await page.keyboard.press(key);
};
const type = async (page: Page, target: Locator, text: string) => {
  await tabTo(page, target);
  await page.keyboard.type(text);
};

test("create a project, request a stage and approve it with the keyboard only", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari skips buttons when pressing Tab unless the user turns that on");
  const d = page.getByRole("dialog");
  await page.goto("/dashboard/student/projects?new=1");
  await type(page, d.getByLabel(/Project title/), "Keyboard Rover");
  await type(page, d.getByLabel(/Problem you are solving/), "Labs need a small rover to carry sensors around.");
  await press(page, d.getByRole("button", { name: "Continue" }));
  await type(page, d.getByLabel(/Your solution/), "A differential drive rover with a sensor mast on top.");
  await press(page, d.getByRole("button", { name: "Continue" }));
  const mentor = d.getByLabel(/Faculty mentor/);
  await tabTo(page, mentor);
  const name = await mentor.locator('option[value="mock-mentor-id"]').innerText();
  await page.keyboard.type(name.slice(0, 6));
  await expect(mentor).toHaveValue("mock-mentor-id");
  await press(page, d.getByRole("button", { name: "Create project" }));
  await expect(page.getByRole("heading", { name: "Keyboard Rover" })).toBeVisible();

  const open = page.getByRole("button", { name: "Request Stage Transition" });
  await press(page, open);
  await expect(d).toBeVisible();
  // Focus stays inside the dialog, and Escape hands it back to the opener.
  for (let i = 0; i < 15; i++) await page.keyboard.press("Tab");
  expect(await d.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  await expect(open).toBeFocused();

  await page.keyboard.press("Enter");
  await type(page, d.getByLabel(/What you achieved/), "Built a working chassis and drove it across the lab.");
  const chooser = page.waitForEvent("filechooser");
  await press(page, d.getByRole("button", { name: "Supporting evidence" }));
  await (await chooser).setFiles({ name: "proof.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
  await press(page, d.getByRole("button", { name: "Send request" }));
  await expect(page.getByText("Review In Progress")).toBeVisible();

  await page.goto("/dashboard/mentor/queue");
  await press(page, page.getByRole("button", { name: /Open Review & Decide/ }).last()); // longest waiting first, so the new request is last
  await expect(d.getByRole("heading", { name: "Keyboard Rover" })).toBeVisible();
  await type(page, d.getByLabel(/Your feedback/), "Chassis evidence is convincing.");
  await press(page, d.getByRole("button", { name: "Approve" }), "Space");
  await expect(d).toBeHidden();
});

test("the command palette opens, moves and navigates by keyboard", async ({ page }) => {
  await page.goto("/dashboard/student");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.type("achiev");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/achievements/);
});
