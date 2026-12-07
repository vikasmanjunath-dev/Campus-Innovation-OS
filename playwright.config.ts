import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  // home.spec.ts and scene.spec.ts test the original Next.js landing, which the 3D landing in ./landing now replaces at "/".
  // The new landing has its own suite: cd landing && npm test.
  testIgnore: ["**/home.spec.ts", "**/scene.spec.ts"],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    trace: "on-first-retry",
  },
  webServer: process.env.NO_WEBSERVER
    ? undefined
    : {
        command: "npm run start",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120000,
      },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Optional: point at a system Chrome when Playwright browsers are not installed.
        launchOptions: process.env.CHROME_PATH
          ? {
              executablePath: process.env.CHROME_PATH,
              // Software WebGL so the 3D scene can run in headless CI.
              args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
            }
          : {},
      },
    },
  ],
});
