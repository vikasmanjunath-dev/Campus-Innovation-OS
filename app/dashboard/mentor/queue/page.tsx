"use client";

import * as React from "react";
import Link from "next/link";
import {
  getMentorQueueAction,
  ReviewQueueItem,
} from "@/lib/mentor/actions";
import { AchievementReviewList } from "@/components/mentor/achievement-review-list";
import { ReviewDecisionModal } from "@/components/mentor/review-decision-modal";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import {
  ClipboardCheck,
  CheckCircle2,
  FileText,
  ArrowLeft,
  Search,
} from "lucide-react";
import { useFlash, useLoad } from "@/lib/hooks";
import { WaitingBadge } from "@/components/mentor/waiting-badge";
import { useShowMore } from "@/components/ui/show-more";

export default function MentorQueuePage() {
  const [queue, setQueue] = React.useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filterStage, setFilterStage] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeItem, setActiveItem] = React.useState<ReviewQueueItem | null>(null);
  const [banner, setBanner] = useFlash(4000);

  const loadData = React.useCallback(async () => {
    try {
      setQueue(await getMentorQueueAction());
    } catch {
      setBanner("Could not load the review queue. Refresh to try again.", { sticky: true });
    }
    setLoading(false);
  }, [setBanner]);

  useLoad(loadData);

  const filtered = queue.filter((item) => {
    const matchesStage = filterStage === "all" || item.to_stage === filterStage;
    const matchesSearch =
      !searchQuery ||
      item.project_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.department_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesSearch;
  });

  // Render a page at a time; filters still search everything.
  const { visible, more } = useShowMore(filtered);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/mentor"
              className="min-h-[24px] text-xs font-semibold text-link hover:text-link flex items-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Overview</span>
            </Link>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight mt-1">
            Stage Review Queue
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Evaluate student evidence submissions and approve sequential lifecycle promotions
          </p>
        </div>

        <span className="text-xs font-semibold text-link bg-action/10 px-3 py-1 rounded-full">
          {queue.length} Active Request{queue.length !== 1 ? "s" : ""}
        </span>
      </div>

      {banner && (
        <div className="rounded-xl bg-success-soft border border-success-line p-3 text-xs text-success-ink flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {activeItem && (
        <ReviewDecisionModal
          request={activeItem}
          onCancel={() => setActiveItem(null)}
          onSuccess={(decision) => {
            setActiveItem(null);
            setBanner(`Decision submitted (${decision.toUpperCase().replace("_", " ")}). The team has been notified.`);
            loadData();
          }}
        />
      )}

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {["all", "prototype", "validation", "pilot", "launched"].map((stage) => (
            <button
              key={stage}
              onClick={() => setFilterStage(stage)}
              aria-pressed={filterStage === stage}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                filterStage === stage
                  ? "bg-action text-on-action shadow-xs"
                  : "bg-surface border border-hairline text-ink-2 hover:bg-fill-2"
              }`}
            >
              {stage === "all" ? "All Target Stages" : `Target: ${stage}`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input maxLength={100}
            type="text"
            aria-label="Search queue by project or lead"
            placeholder="Search queue by project or lead..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {/* Queue items */}
      {loading ? (
        <div className="py-16 text-center text-xs text-ink-2">
          Loading stage requests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-hairline bg-fill space-y-2">
          <CheckCircle2 className="h-8 w-8 text-success-ink mx-auto" />
          <h3 className="text-sm font-bold text-ink">No Pending Requests</h3>
          <p className="text-xs text-ink-2">
            No stage transition requests match your selected filters.
          </p>
        </div>
      ) : (
        <>
        <div className="space-y-4">
          {visible.map((item) => (
            <Card key={item.id} className="border-hairline shadow-xs hover:border-action/30 transition-all">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-ink-2">Target Promotion:</span>
                    <StageBadge stage={item.from_stage} />
                    <span className="text-xs font-bold text-ink-2">→</span>
                    <StageBadge stage={item.to_stage} />
                  </div>
                  <WaitingBadge since={item.created_at} />
                </div>

                <CardTitle className="text-base font-bold text-ink mt-2">
                  {item.project_title}
                </CardTitle>
                <CardDescription className="text-xs">
                  Lead Student: <span className="font-semibold text-ink">{item.student_name}</span> • {item.department_name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-fill p-3 border border-hairline text-xs text-ink">
                  <p className="font-semibold text-ink mb-1">Student Narrative:</p>
                  <p className="leading-relaxed">{item.progress_description || item.student_notes}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
                  <div className="flex items-center gap-1.5 text-xs text-ink-2">
                    <FileText className="h-3.5 w-3.5 text-link" />
                    <span>{item.evidence_files.length} Evidence attachment{item.evidence_files.length !== 1 ? "s" : ""}</span>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => setActiveItem(item)}
                    className="h-8 text-xs font-semibold bg-action hover:bg-action-hover text-on-action gap-1.5"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    <span>{item.can_decide === false ? "View request" : "Open Review & Decide"}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {more}
        </>
      )}
      {/* Mounted at once so it loads alongside the queue, shown after it so the queue cannot push it down. */}
      <div className={loading ? "hidden" : undefined}>
        <AchievementReviewList />
      </div>
    </div>
  );
}
