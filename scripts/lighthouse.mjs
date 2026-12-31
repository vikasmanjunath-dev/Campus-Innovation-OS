// Holds the page scores: starts the built app, runs Lighthouse on public pages, fails below the floors.
// Usage: npm run build && npm run test:lighthouse   (set CHROME_PATH to use another Chrome)
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = process.env.LH_PORT ?? "3131";
const BASE = `http://localhost:${PORT}`;
const PAGES = ["/login", "/signup", "/privacy", "/u/aarav-sharma"];
// Performance varies with the machine; the other three do not.
// Draft legal pages are noindex on purpose; every other SEO audit still applies to them.
const NOINDEX = ["/privacy"];
const FLOORS = { performance: 85, accessibility: 100, "best-practices": 95, seo: 100 };

const chrome = process.env.CHROME_PATH ?? (await import("@playwright/test")).chromium.executablePath();
const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", PORT], { stdio: "ignore", env: { ...process.env, NEXT_PUBLIC_DEMO_MODE: "true" } });
const stop = () => server.kill();
process.on("exit", stop);

for (let i = 0; ; i++) {
  try { if ((await fetch(`${BASE}/login`)).ok) break; } catch {}
  if (i > 60) { console.error("server did not start"); process.exit(1); }
  await new Promise((r) => setTimeout(r, 500));
}

const out = mkdtempSync(join(tmpdir(), "lh-"));
let failed = 0;
for (const path of PAGES) {
  const file = join(out, `${path.replace(/\W+/g, "_")}.json`);
  let line;
  let lost;
  // A shared runner sometimes returns no measurement at all. Measure those once more; a low score still fails.
  for (let attempt = 1; attempt <= 2; attempt++) {
    rmSync(file, { force: true });
    const run = spawnSync("node", ["node_modules/lighthouse/cli/index.js", BASE + path, "--quiet", "--only-categories=" + Object.keys(FLOORS).join(","), "--output=json", `--output-path=${file}`, ...(NOINDEX.includes(path) ? ["--skip-audits=is-crawlable"] : []), `--chrome-flags=--headless=new --no-sandbox`], { env: { ...process.env, CHROME_PATH: chrome }, stdio: "ignore" });
    try {
      const { categories, audits } = JSON.parse(readFileSync(file, "utf8"));
      lost = Object.keys(FLOORS).some((k) => categories[k].score === null);
      const scores = Object.fromEntries(Object.keys(FLOORS).map((k) => [k, Math.round(categories[k].score * 100)]));
      const low = Object.entries(FLOORS).filter(([k, floor]) => scores[k] < floor).map(([k]) => k);
      line = `${low.length ? "FAIL" : "ok  "} ${path} ${JSON.stringify(scores)} CLS ${audits["cumulative-layout-shift"].displayValue}${low.length ? " below: " + low.join(",") : ""}`;
    } catch {
      lost = true;
      line = `FAIL ${path} no report (exit ${run.status})`;
    }
    if (!lost) break;
    if (attempt === 1) console.log(`retry ${path}: no measurement`);
  }
  if (line.startsWith("FAIL")) failed++;
  console.log(line);
}
stop();
process.exit(failed ? 1 : 0);
