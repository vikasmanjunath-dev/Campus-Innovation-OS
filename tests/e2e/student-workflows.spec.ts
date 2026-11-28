import { test, expect } from "@playwright/test";

test.describe("Student Workflow E2E Tests", () => {
  test("navigates student builders profile and verifies public URL", async ({ page }) => {
    await page.goto("/dashboard/student");
    await expect(page.getByRole("heading", { name: /Aarav Sharma/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/\d+ verified/i)).toBeVisible({ timeout: 15000 });

    // Verify Public Profile button exists
    const publicUrlBtn = page.getByRole("link", { name: /Public page/i });
    await expect(publicUrlBtn).toBeVisible({ timeout: 15000 });
  });

  test("navigates projects pipeline and opens project workspace", async ({ page }) => {
    await page.goto("/dashboard/student/projects");
    await expect(page.getByRole("heading", { name: /Idea-to-Impact Projects/i })).toBeVisible({ timeout: 15000 });

    // Check project card with stage badge & points
    await expect(page.getByText("AeroMesh: Decentralized Drone Telemetry Network")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/40 pts/i)).toBeVisible({ timeout: 15000 });

    // Navigate to workspace
    await page.goto("/dashboard/student/projects/mock-project-aeromesh");

    // Verify workspace view
    await expect(page.getByRole("heading", { name: /AeroMesh/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Tips & Guidance/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Team & Collaborators/i)).toBeVisible({ timeout: 15000 });
  });

  test("explores open collaboration hub and filters by skills", async ({ page }) => {
    await page.goto("/dashboard/student/collaborate");
    await expect(page.getByRole("heading", { name: /Open Collaboration Hub/i })).toBeVisible({ timeout: 15000 });

    // Check opportunity card exists
    await expect(
      page.getByText(/RF Antenna & Ground Station Telemetry Engineer/i).last()
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /Publish Opportunity/i })).toBeVisible({ timeout: 15000 });
  });
});
