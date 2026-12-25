import "@/lib/validation/zod-config";
import { z } from "zod";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { isDemoMode } from "@/lib/site";

export const WaitlistSchema = z.object({
  email: z.string().trim().toLowerCase().email("That email looks incomplete.").max(254),
  role: z.enum(["student", "teacher", "recruiter"]),
  college: z.string().trim().max(120).optional().or(z.literal("")),
  /** Honeypot: real people never see or fill this. */
  website: z.string().max(200).optional(),
});
export type WaitlistInput = z.infer<typeof WaitlistSchema>;

const hits = new Map<string, number[]>();
const MAX_KEYS = 1000;
export const _rateLimitSize = () => hits.size;
/** Small in-memory limiter: 5 submissions per 10 minutes per client. Resets on deploy; good enough for a waitlist. */
export function rateLimited(key: string, now = Date.now(), max = Number(process.env.WAITLIST_RATE_MAX) || 5, windowMs = 600_000): boolean {
  // Forget idle clients, or every address ever seen stays in memory.
  if (hits.size >= MAX_KEYS) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}
export const _resetRateLimit = () => hits.clear();

export const waitlistFile = () => process.env.WAITLIST_FILE || path.join(os.tmpdir(), "campus-waitlist.jsonl");

/** Demo mode appends to a local file. With Supabase configured it inserts into public.waitlist_signups. */
export async function saveSignup(v: { email: string; role: string; college?: string }): Promise<"saved" | "duplicate"> {
  const row = { email: v.email, role: v.role, college: v.college || null };
  if (isDemoMode) {
    const file = waitlistFile();
    const existing = await fs.readFile(file, "utf8").catch(() => "");
    if (existing.split("\n").some((l) => l && (JSON.parse(l) as typeof row).email === row.email && (JSON.parse(l) as typeof row).role === row.role)) return "duplicate";
    await fs.appendFile(file, JSON.stringify({ ...row, at: new Date().toISOString() }) + "\n");
    return "saved";
  }
  const { createClient } = await import("@/lib/supabase/server");
  const { error } = await createClient().from("waitlist_signups").insert(row);
  if (error?.code === "23505") return "duplicate";
  if (error) throw new Error(error.message);
  return "saved";
}
