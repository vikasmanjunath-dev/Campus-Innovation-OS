"use server";

import { isoDay } from "@/lib/format";
import { dbMessage } from "@/lib/db-error";
import { orThrow } from "@/lib/supabase/or-throw";
import { revalidatePath } from "next/cache";
import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation/id";
import { csvCell } from "@/lib/department/metrics";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { demoId } from "@/lib/demo/store";
import { adminDemo } from "./store";

export interface MembershipRow {
  id: string;
  user_id: string;
  display_name: string;
  role: string;
  status: string;
  department: string;
  created_at: string;
}

export interface AuditRow {
  id: string;
  action: string;
  actor: string;
  target: string;
  created_at: string;
}

const decisionSchema = z.object({
  membershipId: idSchema("Invalid membership ID"),
  decision: z.enum(["active", "rejected"]),
});

/** Memberships the caller administers (pending first). The database returns none to anyone else. */
export async function listMembershipsAction(): Promise<MembershipRow[]> {
  if (isDemoMode) return adminDemo.members;
  const supabase = createClient();
  const rows = await fetchAll<MembershipRow>((from, to) => supabase.rpc("list_memberships").order("id").range(from, to));
  // Paging needs a unique order; people expect pending first, then names.
  return rows.sort(
    (a, b) => Number(b.status === "pending") - Number(a.status === "pending") || a.display_name.localeCompare(b.display_name)
  );
}

export async function decideMembershipAction(input: {
  membershipId: string;
  decision: "active" | "rejected";
}): Promise<{ success: boolean; error?: string }> {
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { membershipId, decision } = parsed.data;

  if (isDemoMode) {
    const m = adminDemo.members.find((x) => x.id === membershipId);
    if (!m) return { success: false, error: "Membership not found" };
    m.status = decision;
    adminDemo.audit.unshift({
      id: demoId("a"),
      action: `MEMBERSHIP_${decision.toUpperCase()}`,
      actor: "Demo administrator",
      target: `${m.display_name} (${m.role})`,
      created_at: new Date().toISOString(),
    });
  } else {
    const { error } = await createClient().rpc("decide_membership", {
      p_membership_id: membershipId,
      p_decision: decision,
    });
    if (error) return { success: false, error: dbMessage(error) };
  }
  revalidatePath("/dashboard/department/members");
  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

/** Latest audit events. Row security limits these to platform administrators. */
export async function listAuditAction(limit = 100, offset = 0): Promise<AuditRow[]> {
  if (isDemoMode) return adminDemo.audit.slice(offset, offset + limit);
  const supabase = createClient();
  const data = await fetchAll<any>(
    (from, to) =>
      supabase
        .from("audit_events")
        .select("id, action, target_type, target_id, created_at, actor:actor_user_id(display_name)")
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset + from, offset + to) as any,
    limit
  );
  return data.map((e: any) => ({
    id: e.id,
    action: e.action,
    actor: e.actor?.display_name ?? "System",
    target: `${e.target_type} ${e.target_id?.slice(0, 8) ?? ""}`.trim(),
    created_at: e.created_at,
  }));
}

const departmentSchema = z.object({
  name: z.string().trim().min(3, "Name needs at least 3 characters").max(120),
  code: z.string().trim().toUpperCase().regex(/^[A-Z]{2,10}$/, "Code is 2 to 10 letters"),
});

/** Adds a department to the administrator's institution. Row security allows platform admins only. */
export async function createDepartmentAction(input: { name: string; code: string }): Promise<{ success: boolean; error?: string }> {
  const parsed = departmentSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { name, code } = parsed.data;

  if (isDemoMode) {
    return { success: false, error: "Departments cannot be added in demo mode." };
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: mine, error: mineError } = await supabase
    .from("memberships")
    .select("institution_id")
    .eq("user_id", user?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("role", "platform_admin")
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  if (mineError) return { success: false, error: "Could not check your role. Try again." };
  if (!mine) return { success: false, error: "Only a platform administrator can add departments." };
  const { error } = await supabase.from("departments").insert({ institution_id: mine.institution_id, name, code });
  if (error) return { success: false, error: error.code === "23505" ? "That code is already used." : dbMessage(error) };
  revalidatePath("/dashboard/admin");
  return { success: true };
}

export interface DepartmentRow {
  id: string;
  name: string;
  code: string;
}

export async function listDepartmentsAction(): Promise<DepartmentRow[]> {
  if (isDemoMode) return [adminDemo.department];
  const data = orThrow(await createClient().from("departments").select("id, name, code").order("name"));
  return (data ?? []) as DepartmentRow[];
}

/** Renames a department. Row security allows platform administrators only. */
export async function renameDepartmentAction(input: { id: string; name: string; code: string }): Promise<{ success: boolean; error?: string }> {
  const parsed = departmentSchema.safeParse(input);
  if (!parsed.success || !idSchema().safeParse(input.id).success) {
    return { success: false, error: parsed.success ? "Invalid department" : parsed.error.issues[0]?.message };
  }
  if (isDemoMode) {
    if (input.id !== adminDemo.department.id) return { success: false, error: "Department not found" };
    Object.assign(adminDemo.department, parsed.data);
  } else {
    const { data, error } = await createClient().from("departments").update(parsed.data).eq("id", input.id).select("id");
    if (error) return { success: false, error: error.code === "23505" ? "That code is already used." : dbMessage(error) };
    if (!data?.length) return { success: false, error: "Only a platform administrator can edit departments." };
  }
  revalidatePath("/dashboard/admin");
  return { success: true };
}

const roleSchema = z.object({
  membershipId: idSchema("Invalid membership ID"),
  role: z.enum(["student", "mentor", "department_admin", "platform_admin"]),
});

/** Changes a member's role; the database function decides who may grant what. */
export async function setMemberRoleAction(input: z.input<typeof roleSchema>): Promise<{ success: boolean; error?: string }> {
  const parsed = roleSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { membershipId, role } = parsed.data;
  if (isDemoMode) {
    const m = adminDemo.members.find((x) => x.id === membershipId);
    if (!m) return { success: false, error: "Membership not found" };
    adminDemo.audit.unshift({ id: demoId("a"), action: "MEMBERSHIP_ROLE_ASSIGNED", actor: "Demo administrator", target: `${m.display_name}: ${m.role} to ${role}`, created_at: new Date().toISOString() });
    m.role = role;
  } else {
    const { error } = await createClient().rpc("set_member_role", { p_membership_id: membershipId, p_role: role });
    if (error) return { success: false, error: dbMessage(error) };
  }
  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/department/members");
  return { success: true };
}

/** The latest 5000 audit events as CSV. Row security limits rows to platform administrators. */
export async function exportAuditCsvAction(): Promise<{ filename: string; csv: string }> {
  const rows = await listAuditAction(5000);
  const lines = [["Time", "Action", "Actor", "Target"], ...rows.map((r) => [r.created_at, r.action, r.actor, r.target])];
  return {
    filename: `audit_log_${isoDay(Date.now())}.csv`,
    csv: lines.map((cells) => cells.map(csvCell).join(",")).join("\r\n"),
  };
}

/** Deletes an empty department. The database refuses one that still has people or records. */
export async function deleteDepartmentAction(id: string): Promise<{ success: boolean; error?: string }> {
  if (isDemoMode) return { success: false, error: "This department still has members or records" };
  if (!idSchema().safeParse(id).success) return { success: false, error: "Invalid department" };
  const { data, error } = await createClient().from("departments").delete().eq("id", id).select("id");
  if (error) return { success: false, error: dbMessage(error) };
  if (!data?.length) return { success: false, error: "Only a platform administrator can delete departments." };
  revalidatePath("/dashboard/admin");
  return { success: true };
}
