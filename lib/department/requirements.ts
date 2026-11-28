"use server";

import { revalidatePath } from "next/cache";
import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { activeMembership } from "@/lib/auth/membership";
import { orThrow } from "@/lib/supabase/or-throw";

export type Requirements = Partial<Record<"prototype" | "validation" | "pilot" | "launched", string>>;

const g = globalThis as unknown as { __ciosRequirements?: Requirements };
const demoStore = () => (g.__ciosRequirements ??= {});

/** The caller's department, or the department of a given project. */
async function departmentOf(supabase: ReturnType<typeof createClient>, projectId?: string) {
  if (projectId) {
    const data = orThrow(await supabase.from("projects").select("department_id").eq("id", projectId).maybeSingle());
    return (data?.department_id as string | undefined) ?? null;
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? ((await activeMembership(supabase, user.id))?.department_id ?? null) : null;
}

/** Overrides only; stages without one use the built-in text. */
export async function getStageRequirementsAction(projectId?: string): Promise<Requirements> {
  if (isDemoMode) return { ...demoStore() };
  const supabase = createClient();
  const department = await departmentOf(supabase, projectId);
  if (!department) return {};
  const data = orThrow(await supabase.from("stage_requirements").select("stage, requirement").eq("department_id", department));
  return Object.fromEntries((data ?? []).map((r: { stage: string; requirement: string }) => [r.stage, r.requirement]));
}

const schema = z.object({
  stage: z.enum(["prototype", "validation", "pilot", "launched"]),
  requirement: z.string().trim().max(500, "Keep it under 500 characters").refine((v) => v === "" || v.length >= 10, "Write at least 10 characters, or clear it"),
});

/** Sets or, with empty text, removes the department's requirement for a stage. */
export async function setStageRequirementAction(input: z.input<typeof schema>): Promise<{ success: boolean; error?: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { stage, requirement } = parsed.data;

  if (isDemoMode) {
    if (requirement) demoStore()[stage] = requirement;
    else delete demoStore()[stage];
  } else {
    const supabase = createClient();
    const department_id = await departmentOf(supabase);
    if (!department_id) return { success: false, error: "Only a department administrator can change this." };
    const { data, error } = requirement
      ? await supabase.from("stage_requirements").upsert({ department_id, stage, requirement, updated_at: new Date().toISOString() }).select("stage")
      : await supabase.from("stage_requirements").delete().eq("department_id", department_id).eq("stage", stage).select("stage");
    if (error || (requirement && !data?.length)) return { success: false, error: "Only a department administrator can change this." };
  }
  revalidatePath("/dashboard/department/members");
  return { success: true };
}
