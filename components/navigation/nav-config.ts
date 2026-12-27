import {
  User, FolderGit2, Layers, Award, Settings, ClipboardCheck, History, BarChart3,
  FileSpreadsheet, Building, Shield, GraduationCap, Users, Building2, ShieldCheck,
  CalendarDays, type LucideIcon,
} from "lucide-react";

export type RoleKey = "student" | "mentor" | "department" | "admin";

export interface NavItem {
  title: string;
  /** Short label for the mobile tab bar. */
  short: string;
  href: string;
  icon: LucideIcon;
}

export interface RoleConfig {
  key: RoleKey;
  label: string;
  short: string;
  icon: LucideIcon;
  home: string;
  title: string;
  badge: string;
  persona: string;
  nav: NavItem[];
}

export const ROLES: RoleConfig[] = [
  {
    key: "student",
    label: "Student",
    short: "Student",
    icon: GraduationCap,
    home: "/dashboard/student",
    title: "Builder workspace",
    badge: "Student builder",
    persona: "Aarav Sharma",
    nav: [
      { title: "Builders Profile", short: "Profile", href: "/dashboard/student", icon: User },
      { title: "Idea-to-Impact Tracker", short: "Projects", href: "/dashboard/student/projects", icon: FolderGit2 },
      { title: "Collaboration Hub", short: "Collab", href: "/dashboard/student/collaborate", icon: Layers },
      { title: "Achievements & Evidence", short: "Evidence", href: "/dashboard/student/achievements", icon: Award },
      { title: "Deadlines", short: "Due", href: "/dashboard/student/deadlines", icon: CalendarDays },
      { title: "Explore Projects", short: "Explore", href: "/dashboard/student/explore", icon: Layers },
      { title: "Settings & Visibility", short: "Settings", href: "/dashboard/student/settings", icon: Settings },
    ],
  },
  {
    key: "mentor",
    label: "Faculty Mentor",
    short: "Faculty",
    icon: Users,
    home: "/dashboard/mentor",
    title: "Mentor workspace",
    badge: "Faculty reviewer",
    persona: "Dr. Radhika Nair",
    nav: [
      { title: "Mentor Overview", short: "Overview", href: "/dashboard/mentor", icon: Layers },
      { title: "Review Queue", short: "Queue", href: "/dashboard/mentor/queue", icon: ClipboardCheck },
      { title: "Assigned Projects", short: "Projects", href: "/dashboard/mentor/projects", icon: FolderGit2 },
      { title: "Review History", short: "History", href: "/dashboard/mentor/history", icon: History },
    ],
  },
  {
    key: "department",
    label: "Department HOD",
    short: "Dept",
    icon: Building2,
    home: "/dashboard/department",
    title: "Department pulse",
    badge: "HOD / Dept admin",
    persona: "Dr. Meera Iyer",
    nav: [
      { title: "Department Pulse", short: "Pulse", href: "/dashboard/department", icon: BarChart3 },
      { title: "Project Pipeline", short: "Pipeline", href: "/dashboard/department/pipeline", icon: FolderGit2 },
      { title: "Verified Achievements", short: "Verified", href: "/dashboard/department/achievements", icon: Award },
      { title: "Export & Reports", short: "Reports", href: "/dashboard/department/reports", icon: FileSpreadsheet },
      { title: "Members & Approvals", short: "Members", href: "/dashboard/department/members", icon: Users },
    ],
  },
  {
    key: "admin",
    label: "Platform Admin",
    short: "Admin",
    icon: ShieldCheck,
    home: "/dashboard/admin",
    title: "Platform administration",
    badge: "Platform admin",
    persona: "Platform Admin",
    nav: [
      { title: "Institutions & Departments", short: "Institutes", href: "/dashboard/admin", icon: Building },
      { title: "Users & Roles", short: "Users", href: "/dashboard/admin/users", icon: User },
      { title: "Security & Audit", short: "Audit", href: "/dashboard/admin/audit", icon: Shield },
    ],
  },
];

export function roleFromPath(pathname: string): RoleConfig {
  return (
    ROLES.find((r) => r.key !== "student" && pathname.startsWith(`/dashboard/${r.key}`)) ??
    ROLES[0]
  )!;
}

/** A nav item is active on its own page and on its children (e.g. a project detail under Projects). */
export function isActive(pathname: string, item: NavItem, role: RoleConfig): boolean {
  if (item.href === role.home) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function currentTitle(pathname: string, role: RoleConfig): string {
  const hit = [...role.nav].sort((a, b) => b.href.length - a.href.length).find((i) => isActive(pathname, i, role));
  return hit?.title ?? role.title;
}
