import { isDemoMode } from "@/lib/site";

export type CommandKind = "Page" | "Project" | "Person" | "Action";

export interface CommandItem {
  id: string;
  kind: CommandKind;
  title: string;
  subtitle?: string;
  /** Navigates when set. */
  href?: string;
  /** Named in-app action (handled by the palette). */
  action?: "toggle-theme" | "sign-out" | "new-project";
  keywords?: string;
}

/** Sample projects and people of the demo workspace. Live accounts must never see them. */
const DEMO_ITEMS: CommandItem[] = [
  { id: "proj-aero", kind: "Project", title: "AeroMesh: Decentralized Drone Telemetry Network", subtitle: "Prototype · Team of 3", href: "/dashboard/student/projects/mock-project-aeromesh" },
  { id: "pe-aarav", kind: "Person", title: "Aarav Sharma", subtitle: "Student · B.Tech CSE", href: "/u/aarav-sharma" },
  { id: "pe-radhika", kind: "Person", title: "Dr. Radhika Nair", subtitle: "Faculty mentor · IoT & Networking", href: "/dashboard/mentor" },
  { id: "pe-verma", kind: "Person", title: "Prof. K. Verma", subtitle: "Faculty mentor · Embedded Systems", href: "/dashboard/mentor" },
];

/** Pages are real routes. */
export const COMMAND_ITEMS: CommandItem[] = [
  { id: "p-student", kind: "Page", title: "Builders Profile", subtitle: "Student", href: "/dashboard/student", keywords: "home profile overview" },
  { id: "p-projects", kind: "Page", title: "Idea-to-Impact Tracker", subtitle: "Student", href: "/dashboard/student/projects", keywords: "projects stages journey" },
  { id: "p-collab", kind: "Page", title: "Collaboration Hub", subtitle: "Student", href: "/dashboard/student/collaborate", keywords: "team opportunities" },
  { id: "p-ach", kind: "Page", title: "Achievements & Evidence", subtitle: "Student", href: "/dashboard/student/achievements", keywords: "evidence upload certificates" },
  { id: "p-settings", kind: "Page", title: "Settings & Visibility", subtitle: "Student", href: "/dashboard/student/settings", keywords: "privacy theme" },
  { id: "p-mentor", kind: "Page", title: "Mentor Overview", subtitle: "Faculty", href: "/dashboard/mentor" },
  { id: "p-queue", kind: "Page", title: "Review Queue", subtitle: "Faculty", href: "/dashboard/mentor/queue", keywords: "approve verify requests" },
  { id: "p-assigned", kind: "Page", title: "Assigned Projects", subtitle: "Faculty", href: "/dashboard/mentor/projects" },
  { id: "p-history", kind: "Page", title: "Review History", subtitle: "Faculty", href: "/dashboard/mentor/history", keywords: "audit decisions" },
  { id: "p-dept", kind: "Page", title: "Department Pulse", subtitle: "Analytics", href: "/dashboard/department", keywords: "analytics metrics" },
  { id: "p-pipeline", kind: "Page", title: "Project Pipeline", subtitle: "Analytics", href: "/dashboard/department/pipeline" },
  { id: "p-dach", kind: "Page", title: "Verified Achievements", subtitle: "Analytics", href: "/dashboard/department/achievements" },
  { id: "p-reports", kind: "Page", title: "Export & Reports", subtitle: "Analytics", href: "/dashboard/department/reports", keywords: "csv download" },
  { id: "p-admin", kind: "Page", title: "Institutions & Departments", subtitle: "Admin", href: "/dashboard/admin" },
  { id: "p-users", kind: "Page", title: "Users & Roles", subtitle: "Admin", href: "/dashboard/admin/users" },
  { id: "p-audit", kind: "Page", title: "Security & Audit", subtitle: "Admin", href: "/dashboard/admin/audit", keywords: "log" },
  ...(isDemoMode ? DEMO_ITEMS : []),
  { id: "a-new", kind: "Action", title: "Create new project", action: "new-project", keywords: "start idea" },
  { id: "a-theme", kind: "Action", title: "Toggle light / dark theme", action: "toggle-theme", keywords: "appearance mode" },
  { id: "a-signout", kind: "Action", title: "Sign out", action: "sign-out", keywords: "logout" },
];

/** Subsequence fuzzy score: higher is better, -1 = no match. Prefix & word-start matches win. */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct === 0) return 1000 - t.length;
  if (direct > 0) return (t[direct - 1] === " " ? 800 : 600) - direct;
  let ti = 0;
  let score = 0;
  let streak = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return -1;
    streak = found === ti ? streak + 1 : 0;
    score += 10 + streak * 5 - Math.min(found - ti, 8);
    ti = found + 1;
  }
  return score;
}

export function searchCommands(query: string, items: CommandItem[] = COMMAND_ITEMS, limit = 9): CommandItem[] {
  if (!query.trim()) return items.filter((i) => i.kind === "Action" || i.id === "p-queue" || i.id === "p-projects").slice(0, limit);
  return items
    .map((i) => ({ i, s: Math.max(fuzzyScore(query, i.title), fuzzyScore(query, `${i.subtitle ?? ""} ${i.keywords ?? ""}`) - 200) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.i);
}
