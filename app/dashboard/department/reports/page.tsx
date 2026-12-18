"use client";

import { downloadText } from "@/lib/download";
import * as React from "react";
import Link from "next/link";
import { exportDepartmentPulseCSVAction } from "@/lib/department/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StageSnapshot } from "@/components/department/stage-snapshot";
import { StageDistribution } from "@/components/ui/stage-distribution";
import { useStageProjects } from "@/components/department/use-stage-projects";
import {
  FileSpreadsheet,
  Download,
  ArrowLeft,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Clock,
} from "lucide-react";
import { DepartmentFilterInput, DATE_RANGE_LABELS } from "@/lib/validation/department";

export default function DepartmentReportsPage() {
  const [selectedRange, setSelectedRange] =
    React.useState<DepartmentFilterInput["dateRange"]>("academic_year");
  const { projects, loading } = useStageProjects();
  const [exporting, setExporting] = React.useState(false);
  const [successBanner, setSuccessBanner] = React.useState<string | null>(null);

  const handleDownload = async (range: DepartmentFilterInput["dateRange"]) => {
    setExporting(true);
    let filename: string;
    try {
      const file = await exportDepartmentPulseCSVAction({
        dateRange: range,
      });
      filename = file.filename;
      downloadText(filename, file.csvContent, "text/csv;charset=utf-8");
    } finally {
      setExporting(false);
    }
    setSuccessBanner(`Downloaded ${filename} successfully.`);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <Link
            href="/dashboard/department"
            className="min-h-[24px] text-xs font-semibold text-link hover:text-link flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Department Pulse</span>
          </Link>
          <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight mt-1">
            Department Innovation Reports & Exports
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Generate audit-compliant CSV reports for NBA, NAAC, NIRF, and Dean of Research accreditation
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-ink bg-fill-2 px-3 py-1.5 rounded-lg border border-hairline">
          <Calendar className="h-3.5 w-3.5 text-ink-2" />
          <span>Active Period: AY 2025-26</span>
        </div>
      </div>

      {successBanner && (
        <div className="rounded-xl bg-success-soft border border-success-line p-3 text-xs text-success-ink flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Preset Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Annual Accreditation */}
        <Card className="border-action/30 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge className="bg-action/10 text-link border-action/30 text-xs font-bold">
                Full Academic Year
              </Badge>
              <FileSpreadsheet className="h-5 w-5 text-link" />
            </div>
            <CardTitle className="text-base font-bold text-ink mt-2">
              Annual Institutional Innovation Report
            </CardTitle>
            <CardDescription className="text-xs text-ink-2 leading-relaxed">
              Complete breakdown of projects, verified achievements, and faculty mentor turnaround statistics. Strictly excludes unverified student drafts.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-0 space-y-3">
            <div className="rounded-lg bg-fill p-2.5 border border-hairline text-xs text-ink-2 space-y-0.5">
              <p className="font-semibold text-ink">Included Sections:</p>
              <p>• 5-Stage Project Distribution & Outcomes</p>
              <p>• Faculty-Verified External Credentials</p>
              <p>• Review Turnaround SLA Adherence</p>
            </div>

            <Button
              onClick={() => handleDownload("academic_year")}
              disabled={exporting}
              className="w-full bg-action hover:bg-action-hover text-on-action font-semibold text-xs gap-1.5 h-9"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export AY 2025-26 CSV</span>
            </Button>
          </CardContent>
        </Card>

        {/* Card 2: Current Semester */}
        <Card className="border-hairline shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs font-bold text-ink">
                Current Semester
              </Badge>
              <Clock className="h-5 w-5 text-link" />
            </div>
            <CardTitle className="text-base font-bold text-ink mt-2">
              Spring 2026 Semester Velocity Report
            </CardTitle>
            <CardDescription className="text-xs text-ink-2 leading-relaxed">
              Recent stage advancement velocity and pending reviews within the active academic semester.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-0 space-y-3">
            <div className="rounded-lg bg-fill p-2.5 border border-hairline text-xs text-ink-2 space-y-0.5">
              <p className="font-semibold text-ink">Included Sections:</p>
              <p>• Mid-Semester Active Progression Funnel</p>
              <p>• Semester Achievement Verifications</p>
              <p>• Active Queue Load per Faculty Mentor</p>
            </div>

            <Button
              variant="secondary"
              onClick={() => handleDownload("semester")}
              disabled={exporting}
              className="w-full font-semibold text-xs gap-1.5 h-9 border-hairline hover:bg-fill"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Semester CSV</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-hairline shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold text-ink">Stage snapshot</CardTitle>
          <CardDescription className="text-xs text-ink-2">
            Where every project sits in the lifecycle today, and how many have gone quiet.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-xs text-ink-2">Loading projects…</p>
          ) : (
            <>
              <StageDistribution projects={projects} />
              <StageSnapshot projects={projects} />
            </>
          )}
        </CardContent>
      </Card>

      {/* Audit & Compliance Standards Card */}
      <Card className="border-hairline bg-fill shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-link" />
            <span>Audit Standards & Data Hygiene Protocol</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-ink-2 space-y-2 leading-relaxed">
          <p>
            All generated reports comply with university accreditation disclosure mandates. Student private personal data (passwords, private repository URLs, unlisted personal notes) are never included in department exports.
          </p>
          <p>
            Achievements uploaded by students without an authorized faculty review timestamp are categorized strictly as self-reported and excluded from official aggregates to prevent audit disqualification.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
