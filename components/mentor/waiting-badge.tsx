import * as React from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { daysWaiting, overdueCutoff } from "@/lib/department/overdue-rules";

/** How long a submission has waited, flagged once it passes the review target. */
export function WaitingBadge({ since }: { since?: string | null }) {
  if (!since) return null;
  const days = Math.max(0, daysWaiting(since));
  const overdue = since < overdueCutoff();
  const text = days === 0 ? "Submitted today" : `Waiting ${days} day${days === 1 ? "" : "s"}`;
  return (
    <Badge variant={overdue ? "pending" : "secondary"} className="gap-1">
      <Clock aria-hidden className="h-3 w-3" />
      {overdue ? `Overdue · ${text}` : text}
    </Badge>
  );
}
