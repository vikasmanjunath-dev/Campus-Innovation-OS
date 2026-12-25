"use server";

import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";

const g = globalThis as unknown as { __ciosDeletion?: { requested: string | null } };
const demoState = () => (g.__ciosDeletion ??= { requested: null });

async function session() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { supabase, userId: user.id } : null;
}

/** When the current user asked for deletion, or null. */
export async function getMyDeletionRequestAction(): Promise<string | null> {
  if (isDemoMode) return demoState().requested;
  const auth = await session();
  if (!auth) return null;
  const data = orThrow(await auth.supabase.from("deletion_requests").select("created_at").eq("user_id", auth.userId).maybeSingle());
  return data?.created_at ?? null;
}

/** Records or withdraws the request. Deleting the account is a manual step for the institution. */
export async function setDeletionRequestAction(wanted: boolean): Promise<{ success: boolean; error?: string }> {
  if (isDemoMode) demoState().requested = wanted ? new Date().toISOString() : null;
  else {
    const auth = await session();
    if (!auth) return { success: false, error: "Please sign in again." };
    const { error } = wanted
      ? await auth.supabase.from("deletion_requests").insert({ user_id: auth.userId })
      : await auth.supabase.from("deletion_requests").delete().eq("user_id", auth.userId);
    if (error && error.code !== "23505") return { success: false, error: "Could not save your request." };
  }
  revalidatePath("/dashboard/student/settings");
  return { success: true };
}

/** Pending requests the caller may see, with names. */
export async function listDeletionRequestsAction(): Promise<{ name: string; created_at: string }[]> {
  if (isDemoMode) return demoState().requested ? [{ name: "Aarav Sharma", created_at: demoState().requested! }] : [];
  const data = orThrow(await createClient().from("deletion_requests").select("created_at, profile:user_id(display_name)").order("created_at"));
  return (data ?? []).map((r: any) => ({ name: r.profile?.display_name ?? "Unnamed", created_at: r.created_at }));
}
