import { defineConfig, devices } from "@playwright/test";

// Demo-mode user journeys. They change in-memory data, so they run one at a time on a fresh server.
// Run `npm run build` first. Set CHROME_PATH to use a system Chrome.
export default defineConfig({
  testDir: "./tests/flows",
  workers: 1,
  reporter: "line",
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:3124", trace: "retain-on-failure" },
  webServer: { command: "npx next start -p 3124", url: "http://localhost:3124/login", reuseExistingServer: false },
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
