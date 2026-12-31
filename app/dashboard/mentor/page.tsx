"use client";

import { MyName, MyDepartment } from "@/components/navigation/identity";
import { isDemoMode } from "@/lib/site";
import * as React from "react";
import Link from "next/link";
import {
  getMentorQueueAction,
  getMentorAssignedProjectsAction,
  getMentorHistoryAction,
  ReviewQueueItem,
  MentorReviewHistoryItem,
} from "@/lib/mentor/actions";
import { ReviewDecisionModal } from "@/components/mentor/review-decision-modal";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { Project } from "@/types";
import {
  ClipboardCheck,
  CheckCircle2,
  FileText,
  ExternalLink,
  FolderGit2,
  ArrowRight,
  History,
} from "lucide-react";
import { useFlash, useLoad } from "@/lib/hooks";
import { WaitingBadge } from "@/components/mentor/waiting-badge";
import { formatDate } from "@/lib/format";

export default function MentorDashboardPage() {
  const [queue, setQueue] = React.useState<ReviewQueueItem[]>([]);
  const [assignedProjects, setAssignedProjects] = React.useState<Project[]>([]);
  const [history, setHistory] = React.useState<MentorReviewHistoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeReviewItem, setActiveReviewItem] = React.useState<ReviewQueueItem | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useFlash(5000);

  const loadData = React.useCallback(async () => {
    const [q, proj, hist] = await Promise.all([
      getMentorQueueAction().catch(() => {
        setFeedbackBanner("Could not load the review queue. Refresh to try again.", { sticky: true });
        return [] as ReviewQueueItem[];
      }),
      getMentorAssignedProjectsAction(),
      getMentorHistoryAction(),
    ]);
    setQueue(q);
    setAssignedProjects(proj);
    setHistory(hist);
    setLoading(false);
  }, [setFeedbackBanner]);

  useLoad(loadData);

  const handleDecisionSuccess = (decision: string) => {
    setActiveReviewItem(null);
    setFeedbackBanner(
      `Review submitted successfully (${decision.toUpperCase().replace("_", " ")}). The student team has been notified and audit event appended.`
    );
    loadData();
  };

  const approvedCount = history.filter((h) => h.decision === "approved").length;

  return (
    <div className="space-y-8">
      <section aria-labelledby="mentor-name" className="rounded-xl bg-surface p-6 shadow-rest md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 id="mentor-name" className="font-display text-2xl text-ink">
                <MyName demo="Dr. Radhika Nair" />
              </h1>
              <Badge variant="accent">Faculty mentor</Badge>
            </div>
            <p className="text-sm text-ink-2">{isDemoMode ? "Associate Professor · Computer Science & Engineering" : <MyDepartment />}</p>
            <p className="max-w-xl text-sm text-ink-2">
              {queue.length === 0
                ? "Nothing is waiting for your review."
                : `${queue.length} stage request${queue.length !== 1 ? "s" : ""} waiting for your review.`}{" "}
              Every decision is saved to the audit trail.
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-3">
            {[
              { label: "Pending", value: queue.length },
              { label: "Approved", value: approvedCount },
              { label: "Teams", value: assignedProjects.length },
            ].map((m) => (
              <div key={m.label} className="min-w-[88px] rounded-xl bg-fill p-3 text-center">
                <dd className="font-display text-2xl text-ink">{m.value}</dd>
                <dt className="text-xs text-ink-2">{m.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {feedbackBanner && (
        <div className="rounded-xl bg-success-soft border border-success-line p-3 text-xs text-success-ink flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Review Decision Modal */}
      {activeReviewItem && (
        <ReviewDecisionModal
          request={activeReviewItem}
          onCancel={() => setActiveReviewItem(null)}
          onSuccess={handleDecisionSuccess}
        />
      )}

      {/* Review Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-link" />
              <span>Pending Stage Transition Queue ({queue.length})</span>
            </h2>
            <p className="text-xs text-ink-2">
              Evidence-backed stage promotion requests submitted by project leads
            </p>
          </div>
          <span className="text-xs font-semibold text-link bg-action/10 px-2.5 py-1 rounded-full border border-action/30">
            Median Turnaround: 2.8 Days
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-ink-2">
            Loading mentor review queue...
          </div>
        ) : queue.length === 0 ? (
          <Card className="border-hairline bg-fill py-10 text-center">
            <CheckCircle2 className="h-8 w-8 text-success-ink mx-auto mb-2" />
            <h3 className="text-sm font-bold text-ink">Queue is Clear!</h3>
            <p className="text-xs text-ink-2 mt-1">
              All submitted stage transition requests have been reviewed and decided.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {queue.map((item) => (
              <Card
                key={item.id}
                className="border-warning-line shadow-xs"
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-ink-2">
                        Transition Request:
                      </span>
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
                    Lead Student: <span className="font-semibold text-ink">{item.student_name}</span> • {item.department_name} • Team of {item.team_size}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Student Narrative */}
                  <div className="rounded-lg bg-fill p-3.5 border border-hairline text-xs space-y-1.5">
                    <p className="font-semibold text-ink">
                      Student Evidence Submission Narrative:
                    </p>
                    <p className="text-ink-2 leading-relaxed">
                      &ldquo;{item.progress_description || item.student_notes}&rdquo;
                    </p>

                    {/* Evidence Attachment Pills */}
                    {item.evidence_files && item.evidence_files.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-2">
                        {item.evidence_files.map((f) => (
                          <span
                            key={f.id}
                            className="inline-flex max-w-full items-center gap-1 text-xs font-semibold text-link bg-surface px-2.5 py-1 rounded border border-action/30 shadow-xs"
                          >
                            <FileText className="h-3 w-3 text-link" />
                            <span className="min-w-0 truncate">{f.file_name}</span>
                            <span className="text-xs text-ink-2">
                              ({(f.file_size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Decision Controls Trigger */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
                    <span className="text-xs text-ink-2 italic">
                      Reviews execute atomically and notify student leads in real-time.
                    </span>

                    <Button
                      size="sm"
                      onClick={() => setActiveReviewItem(item)}
                      className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs gap-1.5 shadow-xs"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>{item.can_decide === false ? "View stage evidence" : "Review Stage Evidence & Decide"}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Assigned Projects Table Preview */}
        <div className={loading ? "hidden" : "mt-8 space-y-3"}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-link" />
              <span>All Assigned Projects ({assignedProjects.length})</span>
            </h3>
            <Link
              href="/dashboard/mentor/projects"
              className="min-h-[24px] text-xs font-semibold text-link hover:text-link flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs" role="region" aria-label="Mentored projects table" tabIndex={0}>
            <table className="w-full text-left text-xs">
              <thead className="bg-fill border-b border-hairline text-ink-2 font-semibold uppercase text-xs">
                <tr>
                  <th className="py-3 px-4">Project Title</th>
                  <th className="py-3 px-4">Current Stage</th>
                  <th className="py-3 px-4">Visibility</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink">
                {assignedProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-fill">
                    <td className="py-3 px-4 font-semibold text-ink">
                      {p.title}
                    </td>
                    <td className="py-3 px-4">
                      <StageBadge stage={p.current_stage} />
                    </td>
                    <td className="py-3 px-4 capitalize text-ink-2">
                      {p.visibility.replace("_", " ")}
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-success-soft text-success-ink px-2 py-0.5 font-medium border border-success-line text-xs capitalize">
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <ButtonLink href={`/dashboard/student/projects/${p.id}`} variant="tertiary" size="sm" chevron={false} className="gap-1.5">
                          <span>Open Workspace</span>
                          <ExternalLink className="h-3 w-3" />
                        </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Review History Summary Preview */}
        {history.length > 0 && (
          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <History className="h-4 w-4 text-link" />
                <span>Recent Review Decisions ({history.length})</span>
              </h3>
              <Link
                href="/dashboard/mentor/history"
                className="min-h-[24px] text-xs font-semibold text-link hover:text-link flex items-center gap-1"
              >
                <span>Full Audit Log</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-2">
              {history.slice(0, 3).map((hist) => (
                <div
                  key={hist.id}
                  className="rounded-lg border border-hairline bg-surface p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">
                        {hist.project_title || "Innovation Project"}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold border capitalize ${
                          hist.decision === "approved"
                            ? "bg-success-soft text-success-ink border-success-line"
                            : hist.decision === "changes_requested"
                            ? "bg-warning-soft text-warning-ink border-warning-line"
                            : "bg-danger-soft text-danger-ink border-danger-line"
                        }`}
                      >
                        {hist.decision.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-ink-2 line-clamp-1 italic">
                      &ldquo;{hist.feedback}&rdquo;
                    </p>
                  </div>

                  <span className="text-xs text-ink-2 shrink-0">
                    {formatDate(hist.reviewed_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
