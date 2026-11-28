import { test, expect } from "@playwright/test";

test.describe("Mentor & Department Pulse Workflow E2E Tests", () => {
  test("renders mentor workspace and opens stage review queue", async ({ page }) => {
    await page.goto("/dashboard/mentor");
    await expect(page.getByRole("heading", { name: /Dr. Radhika Nair/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Pending Stage Transition Queue/i)).toBeVisible({ timeout: 15000 });

    // Verify Review decision button or queue cards exist
    const reviewBtn = page.getByRole("button", { name: /Review Stage Evidence & Decide/i }).first();
    await expect(reviewBtn).toBeVisible({ timeout: 15000 });
  });

  test("renders department pulse dashboard with KPIs and Recharts", async ({ page }) => {
    await page.goto("/dashboard/department");
    await expect(page.getByRole("heading", { name: "Department Pulse", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Active Projects").first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("main").getByText("Verified Achievements", { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Idea-to-Impact Pipeline Funnel/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Faculty Mentorship & Review Velocity/i)).toBeVisible({ timeout: 15000 });

    // Verify Export CSV button
    await expect(page.getByRole("button", { name: /Export CSV/i })).toBeVisible({ timeout: 15000 });
  });

  test("renders verified credentials gallery with faculty audit signatures", async ({ page }) => {
    await page.goto("/dashboard/department/achievements");
    await expect(page.getByRole("heading", { name: /Verified Student Credentials/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Smart India Hackathon Finalist/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Accreditation Ready/i)).toBeVisible({ timeout: 15000 });
  });
});
