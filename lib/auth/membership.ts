import type { createClient } from "@/lib/supabase/server";

/** The user's first active membership: where their new records belong. Server only. */
export async function activeMembership(supabase: ReturnType<typeof createClient>, userId: string) {
  const { data } = await supabase
    .from("memberships")
    .select("institution_id, department_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at")
    .limit(1)
    .maybeSingle();
  return data as { institution_id: string; department_id: string } | null;
}
