import { test, expect, type Page } from "@playwright/test";
const pdf = { name: "proof.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") };
const dlg = (p: Page) => p.getByRole("dialog");

test("B2 B5 B8: create, request, approve, student sees result", async ({ page }) => {
  await page.goto("/dashboard/student/projects?new=1"); // B10
  await dlg(page).getByLabel(/Project title/).fill("Flow Test Rover");
  await dlg(page).getByLabel(/Problem you are solving/).fill("Labs need a small rover to carry sensors around.");
  await dlg(page).getByRole("button", { name: "Continue" }).click();
  await dlg(page).getByLabel(/Your solution/).fill("A differential drive rover with a sensor mast on top.");
  await dlg(page).getByRole("button", { name: "Continue" }).click();
  await dlg(page).getByLabel(/Faculty mentor/).selectOption("mock-mentor-id");
  await dlg(page).getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/projects\/demo-project-/);
  const url = page.url();
  await expect(page.getByRole("heading", { name: "Flow Test Rover" })).toBeVisible();
  await page.getByRole("button", { name: "Request Stage Transition" }).click();
  await dlg(page).getByLabel(/What you achieved/).fill("Built a working chassis and drove it across the lab.");
  await dlg(page).locator('input[type="file"]').setInputFiles(pdf);
  await dlg(page).getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Review In Progress")).toBeVisible();

  await page.goto("/dashboard/mentor/queue");
  await page.getByRole("button", { name: /Open Review & Decide/ }).last().click(); // longest waiting first, so the new request is last
  await expect(dlg(page).getByRole("heading", { name: "Flow Test Rover" })).toBeVisible();
  await dlg(page).getByLabel(/Your feedback/).fill("Chassis evidence is convincing.");
  await dlg(page).getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText(/Decision submitted/)).toBeVisible();

  await page.goto(url);
  await expect(page.getByText("Chassis evidence is convincing.").first()).toBeVisible();
  await expect(page.getByText("Next eligible transition: Validation")).toBeVisible();
  await expect(page.getByText("35", { exact: true })).toBeVisible();
});

test("B6 B7: each project shows itself", async ({ page }) => {
  for (const [id, title] of [["mock-project-biosync", /BioSync/], ["proj-waste-mgmt", /Food Waste/], ["proj-micro-inverter", /Micro-Inverter/], ["proj-lib-occ", /Library Occupancy/]] as const) {
    await page.goto(`/dashboard/student/projects/${id}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  }
});

test("B3 B4: invitation, invite, publish, apply", async ({ page }) => {
  await page.goto("/dashboard/student/collaborate");
  await page.getByRole("button", { name: /Accept & Join/ }).click();
  await expect(page.getByText("Invitation accepted!", { exact: false })).toBeVisible();
  await expect(page.getByText(/Pending Team Invitations/)).toBeHidden();
  await page.getByRole("button", { name: /Apply to Collaborate/ }).first().click();
  await page.locator("textarea").fill("I have built antennas for our satellite club.");
  await page.getByRole("button", { name: "Send Application" }).click();
  await expect(page.getByText(/Application submitted!/)).toBeVisible();
  await page.getByRole("button", { name: "Publish Opportunity" }).click();
  await page.getByPlaceholder(/Computer Vision Model/).fill("Flow test role");
  await page.getByPlaceholder(/Describe the technical/).fill("Help us calibrate sensors for the next field trial.");
  await page.getByPlaceholder(/4-6 hours/).fill("4 hours a week for a month");
  await page.getByRole("button", { name: "Publish to Collaboration Hub" }).click();
  await expect(page.getByRole("heading", { name: "Flow test role" })).toBeVisible();

  await page.goto("/dashboard/student/projects/mock-project-aeromesh");
  await expect(page.getByText("Sneha Patel").first()).toBeVisible();
  await page.getByRole("button", { name: "Invite Collaborator" }).click();
  await page.getByText("Ananya Iyer").click();
  await page.getByPlaceholder(/Firmware Engineer/).fill("Data lead");
  await page.getByRole("button", { name: "Dispatch Invitation" }).click();
  await expect(page.getByText("Invitation sent to Ananya Iyer!")).toBeVisible();
});

test("B9: achievement, profile, sign in", async ({ page }) => {
  await page.goto("/dashboard/student/achievements");
  await page.getByRole("button", { name: "Submit New Achievement" }).click();
  await dlg(page).getByLabel(/^Title/).fill("Flow test award");
  await dlg(page).getByLabel(/Description/).fill("Won the internal flow test round.");
  await dlg(page).getByRole("button", { name: /Submit for verification/ }).click();
  await expect(page.getByRole("heading", { name: "Flow test award" })).toBeVisible();

  await page.goto("/dashboard/student/settings");
  await page.getByPlaceholder("Aarav Sharma").fill("Aarav Flow");
  await page.getByRole("button", { name: "Save Profile" }).click();
  await expect(page.getByText("Profile updated successfully.")).toBeVisible();
  await page.reload();
  await expect(page.getByPlaceholder("Aarav Sharma")).toHaveValue("Aarav Flow");

  await page.goto("/login");
  await page.getByLabel(/Institutional email/).fill("someone@apex-tech.edu");
  await page.getByLabel(/^Password/).fill("demo-only-value");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/dashboard\/student/);
});
