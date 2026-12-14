import { formatDate } from "@/lib/format";
import { listAuditAction, listDepartmentsAction, listMembershipsAction } from "@/lib/admin/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DepartmentList } from "@/components/mentor/department-list";
import { InstitutionSettings } from "@/components/mentor/institution-settings";
import { listInstitutionsAction } from "@/lib/admin/institutions";
import { AddDepartment } from "@/components/mentor/add-department";
import {
  ShieldAlert,
  Building,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PlatformAdminPage() {
  const [events, members] = await Promise.all([listAuditAction(5), listMembershipsAction()]);
  const active = members.filter((m) => m.status === "active");
  const departmentRows = await listDepartmentsAction();
  const institutions = await listInstitutionsAction();
  const departments = departmentRows.map((d) => d.name);
  const count = (role: string) => active.filter((m) => m.role === role).length;

  return (
    <div className="space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight">
              Platform Administration
            </h1>
            <Badge className="bg-inverse text-on-inverse">
              Super Admin Control
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Tenant provisioning, department lifecycle, role governance, and security audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <AddDepartment />
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Institutions
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between">
              <span>{members.length ? 1 : 0}</span>
              <Building className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Pilot institution
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Departments Active
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between">
              <span>{departments.length}</span>
              <Building className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            {departments.join(", ") || "None yet"}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Enrolled Users
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between">
              <span>{active.length}</span>
              <Users className="h-5 w-5 text-success-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            {count("student")} students • {count("mentor")} mentors • {count("department_admin") + count("platform_admin")} admins
          </CardContent>
        </Card>
      </div>

      <InstitutionSettings institutions={institutions} />

      <DepartmentList departments={departmentRows} />

      {/* Security Audit Events */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-link" />
                <span>Institutional Audit Trail</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Append-only log of security, stage transitions, and verification decisions
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">
              Append-only
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length === 0 && <p className="text-xs text-ink-2">No events yet.</p>}
            {events.map((event) => (
              <div key={event.id} className="flex flex-col gap-1 rounded-lg border border-hairline p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="font-bold text-ink">{event.action}</span> <span className="text-ink-2">{event.actor}</span>
                  <p className="break-words text-ink-2">{event.target}</p>
                </div>
                <time dateTime={event.created_at} className="text-ink-2">{formatDate(event.created_at)}</time>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
