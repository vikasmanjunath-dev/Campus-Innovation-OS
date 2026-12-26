"use client";

import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2 } from "lucide-react";

interface MentorWorkload {
  mentorName: string;
  assignedCount: number;
  reviewsCompleted: number;
  approvalRate: number;
  avgTurnaroundDays: number;
}

interface MentorActivityTableProps {
  workloads: MentorWorkload[];
}

export function MentorActivityTable({ workloads }: MentorActivityTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs" role="region" aria-label="Mentor activity table" tabIndex={0}>
      <table className="w-full text-left text-xs">
        <thead className="bg-fill border-b border-hairline text-ink-2 font-semibold uppercase text-xs">
          <tr>
            <th className="py-3 px-4">Faculty Mentor</th>
            <th className="py-3 px-4 text-center">Assigned Projects</th>
            <th className="py-3 px-4 text-center">Reviews Completed</th>
            <th className="py-3 px-4 text-center">Approval Rate</th>
            <th className="py-3 px-4 text-right">Avg Turnaround</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline text-ink">
          {workloads.map((m) => (
            <tr key={m.mentorName} className="hover:bg-fill">
              <td className="py-3 px-4 font-semibold text-ink">
                {m.mentorName}
              </td>
              <td className="py-3 px-4 text-center">
                <span className="font-bold text-ink">{m.assignedCount}</span>
              </td>
              <td className="py-3 px-4 text-center">
                <span className="inline-flex items-center gap-1 font-bold text-link">
                  <CheckCircle2 className="h-3 w-3 text-success-ink" />
                  {m.reviewsCompleted}
                </span>
              </td>
              <td className="py-3 px-4 text-center">
                <Badge
                  variant={m.approvalRate >= 90 ? "default" : "outline"}
                  className="text-xs font-bold"
                >
                  {m.approvalRate.toFixed(1)}%
                </Badge>
              </td>
              <td className="py-3 px-4 text-right font-medium text-ink-2">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-warning-ink" />
                  {m.avgTurnaroundDays.toFixed(1)} days
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
