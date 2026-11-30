import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** A monitor needs an answer even when the database never replies. */
const TIMEOUT_MS = 5000;
/** Anyone can call this, so the database is asked at most once per interval and server instance. */
const REUSE_MS = 5000;
let last: { ok: boolean; at: number } | null = null;

/** For uptime monitors: 200 when the app can reach its database, 503 when it cannot. No details. */
async function reachable(): Promise<boolean> {
  if (isDemoMode) return true;
  try {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<{ error: Error }>((resolve) => {
      timer = setTimeout(() => resolve({ error: new Error("timeout") }), TIMEOUT_MS);
    });
    // The one read anonymous visitors already have (used by the sign-up form).
    const { error } = await Promise.race([createClient().rpc("list_signup_departments"), late]);
    clearTimeout(timer);
    return !error;
  } catch {
    return false;
  }
}

export async function GET() {
  if (!last || Date.now() - last.at >= REUSE_MS) last = { ok: await reachable(), at: Date.now() };
  const { ok } = last;
  return NextResponse.json({ ok }, { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
