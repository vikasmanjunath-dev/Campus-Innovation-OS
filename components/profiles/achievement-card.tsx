"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Achievement } from "@/types";
import { getAuthorizedEvidenceSignedUrl } from "@/lib/profile/actions";
import {
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  FileText,
  Download,
  MessageSquare,
} from "lucide-react";

import { AchievementActions } from "@/components/profiles/achievement-actions";

interface AchievementCardProps {
  achievement: Partial<Achievement>;
  evidenceFileId?: string;
  evidenceFileName?: string;
  /** Pass to allow withdraw and resubmit. */
  onChanged?: () => void;
  /** All attached files; the first is also shown by the props above. */
  files?: { id?: string; name: string }[];
}

export function AchievementCard({
  achievement,
  evidenceFileId,
  evidenceFileName,
  files,
  onChanged,
}: AchievementCardProps) {
  const [downloading, setDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  const statusConfig = {
    verified: {
      label: "Faculty Certified",
      badgeVariant: "verified" as const,
      icon: CheckCircle2,
    },
    under_review: {
      label: "Under Faculty Review",
      badgeVariant: "pending" as const,
      icon: Clock,
    },
    submitted: {
      label: "Submitted",
      badgeVariant: "pending" as const,
      icon: Clock,
    },
    changes_requested: {
      label: "Changes Requested",
      badgeVariant: "pending" as const,
      icon: AlertTriangle,
    },
    rejected: {
      label: "Declined",
      badgeVariant: "destructive" as const,
      icon: XCircle,
    },
    draft: {
      label: "Draft",
      badgeVariant: "unverified" as const,
      icon: FileText,
    },
  };

  const status = achievement.verification_status || "submitted";
  const currentStatus = statusConfig[status] || statusConfig.submitted;
  const StatusIcon = currentStatus.icon;

  const handleDownloadEvidence = async (fileId = evidenceFileId) => {
    if (!fileId) return;
    setDownloading(true);
    setDownloadError(null);
    // Open the tab during the click; browsers block windows opened after waiting.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    try {
      const res = await getAuthorizedEvidenceSignedUrl(fileId);
      if (res.signedUrl) {
        if (tab) tab.location.href = res.signedUrl;
        else window.location.assign(res.signedUrl);
      } else {
        tab?.close();
        setDownloadError(res.error || "Could not retrieve file.");
      }
    } catch {
      tab?.close();
      setDownloadError("Failed to fetch evidence URL.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="rounded-xl border border-hairline bg-surface p-4 shadow-xs space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-ink">{achievement.title}</h4>
            <span className="rounded-md bg-fill-2 px-2 py-0.5 text-xs font-semibold uppercase text-ink-2">
              {achievement.achievement_type?.replace("_", " ")}
            </span>
          </div>
          <p className="text-xs text-ink-2">
            Achieved on {achievement.achieved_on}
          </p>
        </div>

        <Badge variant={currentStatus.badgeVariant} className="gap-1 text-xs py-0.5">
          <StatusIcon className="h-3 w-3" />
          <span>{currentStatus.label}</span>
        </Badge>
      </div>

      <p className="text-xs text-ink-2 leading-relaxed">
        {achievement.description}
      </p>

      {/* Reviewer Feedback banner if exists */}
      {achievement.reviewer_feedback && (
        <div className="rounded-lg bg-warning-soft border border-warning-line p-2.5 text-xs text-warning-ink space-y-0.5">
          <div className="flex items-center gap-1 font-semibold text-xs text-warning-ink">
            <MessageSquare className="h-3.5 w-3.5 text-warning-ink" />
            <span>Faculty Reviewer Feedback:</span>
          </div>
          <p className="text-warning-ink text-xs italic">
            &ldquo;{achievement.reviewer_feedback}&rdquo;
          </p>
        </div>
      )}

      {/* Evidence Download Action */}
      {(evidenceFileName || evidenceFileId) && (
        <div className="pt-1 flex items-center justify-between gap-2 border-t border-hairline">
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-ink-2">
            <FileText className="h-3.5 w-3.5 shrink-0 text-link" />
            <span className="truncate font-medium text-xs">{evidenceFileName || "Evidence Attachment"}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownloadEvidence()}
            disabled={downloading}
            className="h-7 text-xs text-link hover:text-link gap-1"
          >
            <Download className="h-3 w-3" />
            <span>{downloading ? "Authorizing..." : "View Evidence"}</span>
          </Button>
        </div>
      )}

      {files && files.length > 1 && (
        <ul className="mt-2 space-y-1 text-xs text-ink-2">
          {files.slice(1).map((f, i) => (
            <li key={f.id ?? `${f.name}-${i}`} className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate">{f.name}</span>
              {f.id && (
                <button type="button" disabled={downloading} onClick={() => handleDownloadEvidence(f.id)} className="shrink-0 text-link hover:underline">
                  View
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {onChanged && achievement.id && (
        <AchievementActions
          id={achievement.id}
          status={status}
          description={achievement.description ?? ""}
          onChanged={onChanged}
        />
      )}

      {downloadError && (
        <p className="text-xs text-danger-ink pt-1">{downloadError}</p>
      )}
    </div>
  );
}
