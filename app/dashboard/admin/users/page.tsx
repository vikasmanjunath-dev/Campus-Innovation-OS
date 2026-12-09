import Link from "next/link";
import { MembershipRoster } from "@/components/mentor/membership-roster";
import { Badge } from "@/components/ui/badge";
import { Users, ArrowLeft } from "lucide-react";

export default function AdminUsersPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              aria-label="Back"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight flex items-center gap-2">
              <Users className="h-6 w-6 text-ink" />
              <span>Users & Role Governance</span>
            </h1>
            <Badge className="bg-inverse text-on-inverse">
              Institutional Roster
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Enrolled student builders, accredited faculty mentors, and departmental administrators.
          </p>
        </div>

      </div>

      <MembershipRoster platform />
    </div>
  );
}
