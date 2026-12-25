"use server";

import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";

type Result = { success: boolean; error?: string };

/** Emails a reset link. The reply is the same whether or not the address has an account. */
export async function requestPasswordResetAction(email: string): Promise<Result> {
  const parsed = z.string().trim().max(254, "Email is too long").email("Enter a valid email address").safeParse(email);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  if (isDemoMode) return { success: true };
  const app = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const { error } = await createClient().auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${app}/auth/callback?next=/reset-password`,
  });
  if (error) {
    console.error("resetPasswordForEmail:", error.status, error.message);
    if (error.status === 429) return { success: false, error: "Too many requests. Wait a few minutes and try again." };
  }
  return { success: true };
}

/** Sets a new password for the session created by the emailed link. */
export async function updatePasswordAction(password: string): Promise<Result> {
  const parsed = z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters").safeParse(password);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  if (isDemoMode) return { success: true };
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "This reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  return error ? { success: false, error: error.message } : { success: true };
}

/** The caller's membership status, for the "awaiting approval" notice. */
export async function getMembershipStatusAction(): Promise<"active" | "pending" | "rejected" | null> {
  if (isDemoMode) return null;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const data = orThrow(await supabase.from("memberships").select("status").eq("user_id", user.id));
  const all = (data ?? []).map((m: { status: string }) => m.status);
  return all.includes("active") ? "active" : all.includes("pending") ? "pending" : all.includes("rejected") ? "rejected" : null;
}

/** The caller's department name for page headers. */
export async function getMyDepartmentNameAction(): Promise<string> {
  if (isDemoMode) return "Computer Science & Engineering";
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "";
  const { data } = await supabase
    .from("memberships")
    .select("department:department_id(name)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at")
    .limit(1)
    .maybeSingle();
  return (data as any)?.department?.name ?? "";
}
