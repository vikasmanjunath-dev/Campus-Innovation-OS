/** Demo-mode roster and audit trail. Server only; resets when the server restarts. */
import type { MembershipRow, AuditRow } from "./actions";

const row = (id: string, display_name: string, role: string, status: string, department = "Computer Science & Engineering"): MembershipRow => ({
  id, user_id: `u-${id}`, display_name, role, status, department, created_at: "2025-09-10T10:00:00Z",
});

const g = globalThis as unknown as { __ciosAdmin?: { members: MembershipRow[]; audit: AuditRow[]; department: { id: string; name: string; code: string }; institution: { id: string; name: string; allowed_email_domains: string[] | null; public_profiles_allowed: boolean } } };
export const adminDemo = (g.__ciosAdmin ??= {
  institution: { id: "a0000000-0000-0000-0000-000000000001", name: "Apex Institute of Technology", allowed_email_domains: [], public_profiles_allowed: true },
  department: { id: "demo-department", name: "Computer Science & Engineering", code: "CSE" },
  members: [
    row("usr-6", "Nisha Rao", "student", "pending"),
    row("usr-7", "Dr. Arjun Menon", "mentor", "pending"),
    row("usr-1", "Aarav Sharma", "student", "active"),
    row("usr-2", "Dr. Radhika Nair", "mentor", "active"),
    row("usr-3", "Prof. S. Rao", "department_admin", "active"),
    row("usr-4", "Sneha Patel", "student", "active"),
    row("usr-5", "Vikram Rathi", "student", "active", "Electronics & Communication"),
  ],
  audit: [
    { id: "a1", action: "STAGE_TRANSITION_APPROVED", actor: "Dr. Radhika Nair", target: "AeroMesh: Idea to Prototype", created_at: "2026-02-01T14:30:00Z" },
    { id: "a2", action: "ACHIEVEMENT_VERIFIED", actor: "Dr. Radhika Nair", target: "SIH Finalist", created_at: "2026-01-20T09:00:00Z" },
    { id: "a3", action: "PROJECT_CREATED", actor: "Aarav Sharma", target: "AeroMesh", created_at: "2025-09-10T10:00:00Z" },
  ] as AuditRow[],
});
