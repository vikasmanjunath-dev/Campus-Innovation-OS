const LIMIT = 4096;

/** Reads at most LIMIT bytes; null when the body is larger, so it is never buffered whole. */
async function readCapped(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > LIMIT) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > LIMIT) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Logs browser Content-Security-Policy violation reports. Only the directive and blocked origin are kept. */
export async function POST(request: Request) {
  const text = await readCapped(request);
  if (text === null) return new Response(null, { status: 413 });
  try {
    const report = JSON.parse(text)["csp-report"] ?? {};
    const blocked = String(report["blocked-uri"] ?? "").split("?")[0].slice(0, 200);
    console.warn("csp-report", JSON.stringify({ directive: String(report["violated-directive"] ?? "").slice(0, 80), blocked }));
  } catch {
    // Ignore malformed reports.
  }
  return new Response(null, { status: 204 });
}
