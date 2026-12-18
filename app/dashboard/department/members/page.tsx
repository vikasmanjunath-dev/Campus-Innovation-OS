import { StageRequirements } from "@/components/department/stage-requirements";
import { DeletionRequests } from "@/components/department/deletion-requests";
import { MentorLoadCard } from "@/components/department/mentor-load-card";
import { MembershipRoster } from "@/components/mentor/membership-roster";

export default function DepartmentMembersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight">Members and approvals</h1>
        <p className="mt-1 text-xs text-ink-2">New students and faculty can use the workspace once approved.</p>
      </div>
      <DeletionRequests />
      <MembershipRoster />
      <MentorLoadCard />
      <StageRequirements />
    </div>
  );
}
