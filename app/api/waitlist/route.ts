import { NextResponse } from "next/server";
import { readCapped } from "@/lib/read-capped";
import { WaitlistSchema, rateLimited, saveSignup } from "@/lib/waitlist";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "Too many tries. Wait a few minutes." }, { status: 429 });

  // The largest valid form is well under this.
  const text = await readCapped(req, 4096);
  if (text === null) return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const parsed = WaitlistSchema.safeParse(body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return NextResponse.json({ ok: false, error: "Check the form.", fields }, { status: 400 });
  }
  // Honeypot filled: pretend it worked, store nothing.
  if (parsed.data.website) return NextResponse.json({ ok: true, status: "saved" });
  try {
    const status = await saveSignup(parsed.data);
    return NextResponse.json({ ok: true, status });
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("Too many")) {
      return NextResponse.json({ ok: false, error: e.message }, { status: 429 });
    }
    return NextResponse.json({ ok: false, error: "We could not save that right now." }, { status: 500 });
  }
}
