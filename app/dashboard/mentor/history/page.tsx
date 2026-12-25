"use client";

import * as React from "react";
import { ExportCsv } from "@/components/ui/export-csv";
import Link from "next/link";
import { getMentorHistoryAction, MentorReviewHistoryItem } from "@/lib/mentor/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import {
  History,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Search,
} from "lucide-react";
import { useShowMore } from "@/components/ui/show-more";
import { useLoad } from "@/lib/hooks";
import { formatDate, formatTime, isoDay } from "@/lib/format";

export default function MentorHistoryPage() {
  const [history, setHistory] = React.useState<MentorReviewHistoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [decisionFilter, setDecisionFilter] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  useLoad(React.useCallback(async () => {
    setLoading(true);
    setHistory(await getMentorHistoryAction());
    setLoading(false);
  }, []));

  const filtered = history.filter((item) => {
    const matchesDecision = decisionFilter === "all" || item.decision === decisionFilter;
    const matchesSearch =
      !searchQuery ||
      item.project_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.feedback.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.student_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDecision && matchesSearch;
  });

  // Render a page at a time; filters still search everything.
  const { visible, more } = useShowMore(filtered);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <Link
            href="/dashboard/mentor"
            className="min-h-[24px] text-xs font-semibold text-link hover:text-link flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Overview</span>
          </Link>
          <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight mt-1">
            Faculty Review Audit History
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Tamper-evident log of all stage transition decisions, structured feedback, and timestamps
          </p>
        </div>

        <ExportCsv
          name="review-history"
          header={["Project", "Student", "Review of", "From", "To", "Decision", "Feedback", "Decided on"]}
          rows={filtered.map((h) => [h.project_title ?? "", h.student_name ?? "", h.target_type === "achievement" ? "Achievement" : "Stage request", h.from_stage ?? "", h.to_stage ?? "", h.decision.replace(/_/g, " "), h.feedback, isoDay(h.reviewed_at)])}
        />

        <div className="flex items-center gap-1.5 text-xs text-ink-2 bg-fill-2 px-3 py-1.5 rounded-lg border border-hairline">
          <ShieldCheck className="h-4 w-4 text-link" />
          <span>Audit Trail Compliant</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {["all", "approved", "changes_requested", "rejected"].map((dec) => (
            <button
              key={dec}
              onClick={() => setDecisionFilter(dec)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                decisionFilter === dec
                  ? "bg-action text-on-action shadow-xs"
                  : "bg-surface border border-hairline text-ink-2 hover:bg-fill-2"
              }`}
            >
              {dec.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input maxLength={100}
            type="text"
            aria-label="Search review feedback or project"
            placeholder="Search review feedback or project..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {/* History Items List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-ink-2">
          Loading review history...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-hairline bg-fill space-y-2">
          <History className="h-8 w-8 text-ink-2 mx-auto" />
          <h3 className="text-sm font-bold text-ink">No Review Records Found</h3>
          <p className="text-xs text-ink-2">
            No historical review decisions match your filters.
          </p>
        </div>
      ) : (
        <>
        <div className="space-y-3">
          {visible.map((item) => (
            <Card key={item.id} className="border-hairline shadow-xs">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-ink">
                      {item.project_title || "Project Review"}
                    </span>
                    {item.from_stage && item.to_stage && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <StageBadge stage={item.from_stage} />
                        <span className="text-ink-2">→</span>
                        <StageBadge stage={item.to_stage} />
                      </div>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border capitalize ${
                      item.decision === "approved"
                        ? "bg-success-soft text-success-ink border-success-line"
                        : item.decision === "changes_requested"
                        ? "bg-warning-soft text-warning-ink border-warning-line"
                        : "bg-danger-soft text-danger-ink border-danger-line"
                    }`}
                  >
                    {item.decision === "approved" ? (
                      <CheckCircle2 className="h-3 w-3 text-success-ink" />
                    ) : item.decision === "changes_requested" ? (
                      <AlertTriangle className="h-3 w-3 text-warning-ink" />
                    ) : (
                      <XCircle className="h-3 w-3 text-danger-ink" />
                    )}
                    <span>{item.decision.replace("_", " ")}</span>
                  </span>
                </div>

                <CardDescription className="text-xs text-ink-2 mt-1">
                  Decided on {formatDate(item.reviewed_at)} at {formatTime(item.reviewed_at)}
                  {item.student_name && ` • Student Lead: ${item.student_name}`}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-2 text-xs">
                <div className="rounded-lg bg-fill p-3 border border-hairline text-ink leading-relaxed italic">
                  &ldquo;{item.feedback}&rdquo;
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {more}
        </>
      )}
    </div>
  );
}
