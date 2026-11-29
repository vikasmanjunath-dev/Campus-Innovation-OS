"use server";

import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";
import { institutionSchema, parseDomains } from "@/lib/validation/institution";
import { adminDemo } from "./store";

export interface InstitutionRow {
  id: string;
  name: string;
  allowed_email_domains: string[] | null;
}

export async function listInstitutionsAction(): Promise<InstitutionRow[]> {
  if (isDemoMode) return [adminDemo.institution];
  const data = orThrow(await createClient().from("institutions").select("id, name, allowed_email_domains").order("name"));
  return (data ?? []) as InstitutionRow[];
}

/** Name and sign-up domains. Row security allows platform administrators only. */
export async function updateInstitutionAction(input: { id: string; name: string; domains: string }): Promise<{ success: boolean; error?: string }> {
  const parsed = institutionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { id, name, domains } = parsed.data;
  const update = { name, allowed_email_domains: parseDomains(domains) };

  if (isDemoMode) {
    if (id !== adminDemo.institution.id) return { success: false, error: "Institution not found" };
    Object.assign(adminDemo.institution, update);
  } else {
    const { data, error } = await createClient().from("institutions").update(update).eq("id", id).select("id");
    if (error) return { success: false, error: error.message };
    if (!data?.length) return { success: false, error: "Only a platform administrator can edit the institution." };
  }
  revalidatePath("/dashboard/admin");
  return { success: true };
}
