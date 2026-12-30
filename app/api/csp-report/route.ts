import { readCapped } from "@/lib/read-capped";

const LIMIT = 4096;

/** Logs browser Content-Security-Policy violation reports. Only the directive and blocked origin are kept. */
export async function POST(request: Request) {
  const text = await readCapped(request, LIMIT);
  if (text === null) return new Response(null, { status: 413 });
  try {
    const report = JSON.parse(text)["csp-report"] ?? {};
    const blocked = String(report["blocked-uri"] ?? "").split(/[?#]/)[0]!.slice(0, 200);
    console.warn("csp-report", JSON.stringify({ directive: String(report["violated-directive"] ?? "").slice(0, 80), blocked }));
  } catch {
    // Ignore malformed reports.
  }
  return new Response(null, { status: 204 });
}
