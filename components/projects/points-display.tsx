"use client";

import * as React from "react";
import { ProjectPoint } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Trophy, Sparkles, ChevronDown, ChevronUp, History, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/format";

interface PointsDisplayProps {
  totalPoints: number;
  pointsHistory: ProjectPoint[];
  className?: string;
}

export function PointsDisplay({
  totalPoints,
  pointsHistory,
  className = "",
}: PointsDisplayProps) {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Points Summary Badge / Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-warning-soft border border-warning-line p-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning text-on-action shadow-xs">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-ink tracking-tight">
                {totalPoints}
              </span>
              <span className="text-xs font-bold text-warning-ink uppercase tracking-wide">
                Project Points
              </span>
              <Badge variant="secondary" className="text-xs bg-surface border-warning-line text-warning-ink">
                Level {Math.floor(totalPoints / 25) + 1}
              </Badge>
            </div>
            <p className="text-xs text-ink">
              Verified contributions & approved stage milestones
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-semibold text-warning-ink hover:bg-warning-soft gap-1 h-8"
        >
          <History className="h-3.5 w-3.5" />
          <span>{expanded ? "Hide History" : "Points Ledger"}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {/* Transparent Points History Ledger */}
      {expanded && (
        <Card className="border-warning-line bg-warning-soft shadow-xs">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-warning-ink" />
                <span>Verified Points Ledger</span>
              </CardTitle>
              <span className="text-xs text-ink-2">
                {pointsHistory.length} recorded events
              </span>
            </div>
            <CardDescription className="text-xs text-ink-2">
              Points are awarded exclusively for authenticated, mentor-approved activities and verified achievements.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {pointsHistory.length === 0 ? (
              <p className="text-xs text-ink-2 italic py-2">
                No points recorded yet. Points will be awarded when stage transitions or achievements are verified.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {pointsHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-hairline bg-surface p-2.5 text-xs shadow-xs"
                  >
                    <div className="space-y-0.5 truncate pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-ink truncate">
                          {item.reason}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ink-2">
                        <span>{formatDate(item.created_at)}</span>
                        <span>•</span>
                        <span className="capitalize">{item.source_type.replace(/_/g, " ")}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-warning-soft px-2 py-0.5 text-xs font-bold text-warning-ink shrink-0">
                      <Sparkles className="h-3 w-3 text-warning-ink" />
                      +{item.points} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
