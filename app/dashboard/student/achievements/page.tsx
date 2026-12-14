"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/site";
import { getMyAchievementsAction } from "@/lib/profile/actions";
import { AchievementModal } from "@/components/profiles/achievement-modal";
import { AchievementCard } from "@/components/profiles/achievement-card";
import {
  Award,
  PlusCircle,
  FileCheck2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Sparkles,
} from "lucide-react";

export default function StudentAchievementsPage() {
  const [showAchievementModal, setShowAchievementModal] = React.useState(false);

  // Demo student achievements store (matches student dashboard state)
  const [achievements, setAchievements] = React.useState([
    {
      id: "ach-1",
      title: "Smart India Hackathon Finalist",
      achievement_type: "hackathon" as const,
      description: "National round finalist in IoT & Hardware track for low-power mesh sensor deployment.",
      achieved_on: "2025-10-15",
      verification_status: "verified" as const,
      visibility: "public" as const,
      evidenceFileName: "sih_finalist_certificate.pdf",
    },
    {
      id: "ach-2",
      title: "IEEE Paper Presentation",
      achievement_type: "research_paper" as const,
      description: "Sensor mesh node resilience evaluation paper submitted to IEEE Student Conference.",
      achieved_on: "2026-02-10",
      verification_status: "under_review" as const,
      visibility: "institution_only" as const,
      evidenceFileName: "ieee_paper_acceptance.pdf",
    },
    {
      id: "ach-3",
      title: "Patent Filed: Adaptive Telemetry Mesh Protocol",
      achievement_type: "patent" as const,
      description: "Provisional patent application filed with Indian Patent Office for LoRa peer routing algorithm.",
      achieved_on: "2026-01-18",
      verification_status: "verified" as const,
      visibility: "public" as const,
      evidenceFileName: "ipo_provisional_acknowledgement.pdf",
    },
  ]);

  const [mine, setMine] = React.useState<Awaited<ReturnType<typeof getMyAchievementsAction>> | null>(null);
  const load = React.useCallback(() => {
    getMyAchievementsAction().then(setMine);
  }, []);
  React.useEffect(load, [load]);
  // Live mode shows only database records; the demo keeps its samples below new submissions
  const loading = !isDemoMode && mine === null;
  const all = isDemoMode ? [...(mine?.items ?? []), ...achievements] : (mine?.items ?? []);

  const verifiedCount = all.filter((a) => a.verification_status === "verified").length;
  const pendingCount = all.filter((a) => ["submitted", "under_review"].includes(a.verification_status ?? "")).length;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/student"
              aria-label="Back"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight flex items-center gap-2">
              <Award className="h-6 w-6 text-link" />
              <span>Achievements & Evidence</span>
            </h1>
            <Badge className="bg-action/10 text-link border-action/30">
              Institutional Portfolio
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Faculty-verified credentials, hackathon wins, research papers, and patent evidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => setShowAchievementModal(true)}
            className="gap-1.5 font-medium bg-action hover:bg-action-hover text-on-action text-xs shadow-xs"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Submit New Achievement</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Total Recorded
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between text-ink">
              <span>{all.length}</span>
              <Award className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Across Hackathons, Research, and Patents
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Faculty Verified
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between text-success-ink">
              <span>{verifiedCount}</span>
              <ShieldCheck className="h-5 w-5 text-success-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Approved and published to public profile URL
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase">
              Under Review
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center justify-between text-link">
              <span>{pendingCount}</span>
              <Clock className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Awaiting assigned faculty mentor review
          </CardContent>
        </Card>
      </div>

      {/* Submission Modal Dialog */}
      {showAchievementModal && (
          <AchievementModal
            onCancel={() => setShowAchievementModal(false)}
            onSuccess={() => {
            setShowAchievementModal(false);
            load();
          }}
          />
      )}

      {/* Achievement Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-link" />
            <span>Recorded Credentials & Evidence</span>
          </h2>
          <span className="text-xs text-ink-2">
            Ordered by recency
          </span>
        </div>

        {loading && <p role="status" className="text-sm text-ink-2">Loading your achievements…</p>}
        {!loading && all.length === 0 && (
          <EmptyState
            icon={Award}
            title="No achievements yet"
            description="Add a hackathon, paper, certificate or award with a proof file. A faculty reviewer verifies it, and it then counts on your profile."
            action={<Button onClick={() => setShowAchievementModal(true)}>Add an achievement</Button>}
          />
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {all.map((ach) => (
            <AchievementCard
              key={ach.id}
              // Sample rows are read-only.
              onChanged={mine?.items.some((m) => m.id === ach.id) ? load : undefined}
              achievement={ach}
              evidenceFileName={ach.evidenceFileName}
              files={"files" in ach ? (ach.files as { id?: string; name: string }[] | undefined) : undefined}
                evidenceFileId={"evidenceFileId" in ach ? (ach.evidenceFileId as string | undefined) : undefined}
            />
          ))}
        </div>
      </div>

      {/* Institutional Evidence Notice */}
      <div className="rounded-xl border border-hairline bg-fill p-4 text-xs text-ink-2 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-ink">
          <AlertCircle className="h-4 w-4 text-link" />
          <span>Institutional Verification Standards</span>
        </div>
        <p className="text-xs leading-relaxed text-ink-2">
          Campus Innovation OS enforces tamper-evident evidence retention. All submitted certificates, papers,
          and patent filings are stored in private encrypted object storage and verified by accredited faculty
          mentors. Only verified credentials appear on your public showcase URL.
        </p>
      </div>
    </div>
  );
}
