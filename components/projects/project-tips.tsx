"use client";

import * as React from "react";
import { LifecycleStage } from "@/types";
import { getTipsForStage, StageGuidance } from "@/lib/project/tips";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Lightbulb,
  CheckCircle2,
  Circle,
  AlertOctagon,
  ArrowUpRight,
  Sparkles,
  Compass,
} from "lucide-react";
import { useMounted } from "@/lib/hooks";

interface ProjectTipsProps {
  projectId: string;
  stage: LifecycleStage;
  className?: string;
}

export function ProjectTips({ projectId, stage, className = "" }: ProjectTipsProps) {
  const guidance: StageGuidance = getTipsForStage(stage);

  // Local state for completed tips, persisted per project & stage in localStorage
  const storageKey = `campus_os_tips_${projectId}_${stage}`;
  const [completedTipIds, setCompletedTipIds] = React.useState<string[]>([]);

  // Read storage after hydration, and again when the project or stage changes.
  const mounted = useMounted();
  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  if (mounted && loadedKey !== storageKey) {
    setLoadedKey(storageKey);
    let stored: string[] = [];
    try {
      stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch {
      // Ignore storage errors
    }
    setCompletedTipIds(stored);
  }

  const toggleTip = (id: string) => {
    setCompletedTipIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const totalTips = guidance.tips.length;
  const completedCount = completedTipIds.filter((id) =>
    guidance.tips.some((t) => t.id === id)
  ).length;
  const progressPercent = totalTips > 0 ? Math.round((completedCount / totalTips) * 100) : 0;

  return (
    <Card className={`border-hairline shadow-xs ${className}`}>
      <CardHeader className="pb-3 border-b border-hairline bg-fill">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-action/10 text-link">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
                <span>Tips & Guidance: {guidance.stageName}</span>
                <Badge variant="secondary" className="text-xs uppercase font-semibold">
                  Stage Checklist
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs text-ink-2 mt-0.5">
                {guidance.headline}
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="text-right">
              <span className="text-xs font-bold text-ink">
                {completedCount}/{totalTips} Completed
              </span>
              <div className="w-24 bg-fill-3 h-1.5 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-success h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {guidance.tips.map((tip) => {
            const isDone = completedTipIds.includes(tip.id);

            return (
              <div
                key={tip.id}
                onClick={() => toggleTip(tip.id)}
                className={`group cursor-pointer rounded-xl border p-3.5 transition-all text-xs space-y-1.5 ${
                  isDone
                    ? "bg-success-soft border-success-line text-ink"
                    : "bg-surface border-hairline hover:border-action/30 hover:shadow-xs text-ink"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {tip.category === "common_mistake" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-danger-soft px-1.5 py-0.5 text-xs font-bold text-danger-ink border border-danger-line">
                        <AlertOctagon className="h-3 w-3" />
                        Pitfall
                      </span>
                    ) : tip.category === "improvement_suggestion" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-action/10 px-1.5 py-0.5 text-xs font-bold text-link border border-action/30">
                        <Sparkles className="h-3 w-3" />
                        Polish
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-action/10 px-1.5 py-0.5 text-xs font-bold text-link border border-action/30">
                        <Lightbulb className="h-3 w-3" />
                        Action
                      </span>
                    )}

                    <h4
                      className={`font-bold ${
                        isDone ? "line-through text-ink-2" : "text-ink"
                      }`}
                    >
                      {tip.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    aria-label={isDone ? "Mark tip incomplete" : "Mark tip complete"}
                    className="inline-flex min-h-[24px] min-w-[24px] shrink-0 items-center justify-center text-ink-2 group-hover:text-link transition-colors"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-success-ink fill-success-soft" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-ink-2 leading-relaxed pl-1">
                  {tip.description}
                </p>

                <div className="pt-1 flex items-center justify-between text-xs text-ink-2">
                  <span className="italic">
                    {isDone ? "Completed by student" : "Click card to mark completed"}
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-link" />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
