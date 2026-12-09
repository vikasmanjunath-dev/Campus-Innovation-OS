import { test, expect } from "@playwright/test";

// Compressed script transferred on a first visit (blueprint N10). Raise a limit only on purpose.
const LIMITS: [string, number][] = [
  ["/login", 350], ["/signup", 330], ["/u/aarav-sharma", 270], ["/dashboard/student", 480],
  ["/dashboard/mentor", 430], ["/dashboard/department", 560], ["/dashboard/admin", 410], ["/architecture", 1050],
];

test("pages stay within their script budget", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "measured through the Chrome DevTools protocol");
  const over: string[] = [];
  for (const [path, limit] of LIMITS) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send("Network.enable");
    const scripts = new Set<string>();
    let bytes = 0;
    session.on("Network.responseReceived", (e) => e.type === "Script" && scripts.add(e.requestId));
    session.on("Network.loadingFinished", (e) => scripts.has(e.requestId) && (bytes += e.encodedDataLength));
    await page.goto(path, { waitUntil: "networkidle" });
    if (bytes === 0 || bytes > limit * 1024) over.push(`${path}: ${Math.round(bytes / 1024)} kB (limit ${limit})`);
    await context.close();
  }
  expect(over).toEqual([]);
});
