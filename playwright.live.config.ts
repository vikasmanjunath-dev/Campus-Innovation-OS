import { defineConfig, devices } from "@playwright/test";

// Smoke test against a real Supabase (local stack). See docs/TESTING.md.
export default defineConfig({
  testDir: "./tests/live",
  workers: 1,
  reporter: "line",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: { baseURL: process.env.LIVE_URL || "http://localhost:3125", trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
      },
    },
  ],
});
