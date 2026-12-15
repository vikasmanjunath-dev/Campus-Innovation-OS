// Probe /api/health the way an uptime monitor would. Exit 0 = healthy, 1 = down or slow.
// Usage: node scripts/health-check.mjs https://app.example.org [maxMs=3000]
import { pathToFileURL } from "node:url";

/** Result of one probe: { ok, status, ms, reason }. */
export async function check(base, maxMs = 3000, timeoutMs = 8000) {
  const url = new URL("/api/health", base).href;
  const t0 = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "error" });
    const ms = Date.now() - t0;
    const body = await res.json().catch(() => null);
    if (res.status !== 200 || body?.ok !== true) return { ok: false, status: res.status, ms, reason: `status ${res.status}` };
    if (ms > maxMs) return { ok: false, status: 200, ms, reason: `slow: ${ms} ms > ${maxMs} ms` };
    return { ok: true, status: 200, ms, reason: "" };
  } catch (e) {
    return { ok: false, status: 0, ms: Date.now() - t0, reason: e instanceof Error ? e.name : "error" };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [base, max] = process.argv.slice(2);
  if (!base) { console.error("usage: node scripts/health-check.mjs <app url> [maxMs]"); process.exit(2); }
  const r = await check(base, max ? Number(max) : 3000);
  console.log(`${r.ok ? "OK" : "FAIL"} ${r.ms} ms ${r.reason}`.trim());
  process.exit(r.ok ? 0 : 1);
}
