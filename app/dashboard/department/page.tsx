"use client";

import { academicYearLabel } from "@/lib/format";
import { downloadText } from "@/lib/download";
import { MonthlyTrend } from "@/components/department/monthly-trend";
import { MyDepartment } from "@/components/navigation/identity";
import { useThrowAsync } from "@/components/department/use-load";
import * as React from "react";
import dynamic from "next/dynamic";
import {
  getDepartmentAnalyticsAction,
  exportDepartmentPulseCSVAction,
  DepartmentMetrics,
} from "@/lib/department/actions";
import { MentorActivityTable } from "@/components/department/mentor-activity-table";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Download,
  CheckCircle,
  FileCheck,
  TrendingUp,
  Layers,
  Clock,
  PieChart as PieChartIcon,
  ShieldCheck,
  Users,
} from "lucide-react";
import { OverdueReviews } from "@/components/department/overdue-reviews";
import { DepartmentFilterInput, DATE_RANGE_LABELS } from "@/lib/validation/department";
import { useLoad } from "@/lib/hooks";

// The charting library is large; load it when the charts are drawn, not with the page.
const chartLoading = () => <Skeleton className="h-64 w-full" />;
const StageDistributionChart = dynamic(() => import("@/components/department/stage-distribution-chart").then((m) => m.StageDistributionChart), { ssr: false, loading: chartLoading });
const AchievementCategoryChart = dynamic(() => import("@/components/department/achievement-category-chart").then((m) => m.AchievementCategoryChart), { ssr: false, loading: chartLoading });

export default function DepartmentPulsePage() {
  const [dateRange, setDateRange] = React.useState<DepartmentFilterInput["dateRange"]>("academic_year");
  const [data, setData] = React.useState<DepartmentMetrics | null>(null);
  const [exporting, setExporting] = React.useState(false);

  const fail = useThrowAsync();

  const loadData = React.useCallback(async () => {
    try {
      setData(await getDepartmentAnalyticsAction({ dateRange }));
    } catch (error) {
      fail(error);
    }
  }, [dateRange, fail]);

  useLoad(loadData);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const { filename, csvContent } = await exportDepartmentPulseCSVAction({ dateRange });
      downloadText(filename, csvContent, "text/csv;charset=utf-8");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Pulse Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl text-ink md:text-3xl">
              Department Pulse
            </h1>
            <Badge variant="accent">
              <MyDepartment />
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Institutional system of record for verified student projects, stage transitions, and mentor throughput.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Segmented
            label="Date range"
            value={dateRange}
            onChange={setDateRange}
            options={[
              { value: "30d", label: "30 days" },
              { value: "semester", label: "Semester" },
              { value: "academic_year", label: academicYearLabel() },
              { value: "all", label: "All time" },
            ]}
          />

          <Button variant="secondary" onClick={handleExportCSV} loading={exporting} className="gap-2">
            <Download aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            Export CSV
          </Button>
        </div>
      </div>

      <OverdueReviews />

      {/* Aggregate Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase tracking-wide">
              Active Projects
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-ink flex items-center justify-between">
              <span>{data?.totalProjects ?? "—"}</span>
              <Layers className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Across 5 stages in your department
          </CardContent>
        </Card>

        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase tracking-wide">
              Verified Achievements
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-success-ink flex items-center justify-between">
              <span>{data?.verifiedAchievements ?? "—"}</span>
              <FileCheck className="h-5 w-5 text-success-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Certified with faculty evidence reviews
          </CardContent>
        </Card>

        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase tracking-wide">
              Stage Advancements
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-ink flex items-center justify-between">
              <span>{data?.stageAdvancements ?? "—"}</span>
              <TrendingUp className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Transitions approved during {DATE_RANGE_LABELS[dateRange]}
          </CardContent>
        </Card>

        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold text-ink-2 uppercase tracking-wide">
              Review Turnaround
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-ink flex items-center justify-between">
              <span>{data ? `${data.medianTurnaroundDays} Days` : "—"}</span>
              <Clock className="h-5 w-5 text-warning-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Median faculty decision time (Target: ≤ 7d)
          </CardContent>
        </Card>
      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stage Progression Funnel (Bar Chart) */}
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-link" />
                <span>Idea-to-Impact Pipeline Funnel</span>
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                5 Sequential Stages
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Project distribution across verified sequential stages
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data ? <StageDistributionChart data={data.stageDistribution} /> : <Skeleton className="h-64 w-full" />}
          </CardContent>
        </Card>

        {/* Verified Achievement Categories (Donut Chart) */}
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
                <PieChartIcon className="h-4 w-4 text-link" />
                <span>Verified Credentials by Domain</span>
              </CardTitle>
              <Badge variant="secondary" className="text-xs text-success-ink border-success-line">
                Evidence Audited
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Certified external achievements (unverified drafts excluded)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data ? <AchievementCategoryChart data={data.achievementCategories} /> : <Skeleton className="h-64 w-full" />}
          </CardContent>
        </Card>
      </div>

      {/* Faculty Mentor Activity & Workload Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Users className="h-4 w-4 text-link" />
              <span>Faculty Mentorship & Review Velocity</span>
            </h3>
            <p className="text-xs text-ink-2">
              Department faculty workload distribution and turnaround adherence
            </p>
          </div>
          <span className="text-xs text-ink-2">
            Target SLA: ≤ 7.0 calendar days
          </span>
        </div>

        {data ? <MentorActivityTable workloads={data.mentorWorkloads} /> : <Skeleton className="h-40 w-full" />}
      </div>

      {data && (
        <p className="text-sm text-ink-2">
          In this period: <span className="font-semibold text-ink">{data.projectsCreated}</span> projects created,{" "}
          <span className="font-semibold text-ink">{data.projectsUpdated}</span> updated,{" "}
          <span className="font-semibold text-ink">{data.stageAdvancements}</span> stage advancements.
        </p>
      )}

      {data && <MonthlyTrend months={data.monthly} />}

      {/* Verified vs Self-Reported Table */}
      <Card className="shadow-xs">
        <CardHeader className="pb-3 border-b border-hairline bg-fill">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-link" />
              <span>Audit Separation & Data Integrity Standard</span>
            </CardTitle>
            <span className="text-xs font-bold text-link bg-action/10 px-2.5 py-0.5 rounded-full">
              P0 Integrity Rule
            </span>
          </div>
          <CardDescription className="text-xs text-ink-2">
            Strict institutional separation of faculty-verified achievements from self-reported student drafts
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-3">
          <div className="overflow-x-auto rounded-lg border border-hairline" role="region" aria-label="Verification standard table" tabIndex={0}>
            <table className="w-full text-left text-xs">
              <thead className="bg-fill border-b border-hairline text-ink-2 font-semibold uppercase text-xs">
                <tr>
                  <th className="py-2.5 px-4">Classification</th>
                  <th className="py-2.5 px-4">Count</th>
                  <th className="py-2.5 px-4">Verification Standard</th>
                  <th className="py-2.5 px-4">Department Pulse Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink">
                <tr>
                  <td className="py-3 px-4 font-semibold text-success-ink flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 text-success-ink" />
                    Faculty Verified
                  </td>
                  <td className="py-3 px-4 font-bold">{data?.verifiedAchievements ?? "—"}</td>
                  <td className="py-3 px-4 text-ink-2">
                    Evidence verified in storage by department faculty with review timestamp
                  </td>
                  <td className="py-3 px-4 text-success-ink font-bold">
                    Included in All Institutional Reports & Accreditations
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-warning-ink">
                    Pending Review
                  </td>
                  <td className="py-3 px-4 font-bold">{data?.pendingReview ?? "—"}</td>
                  <td className="py-3 px-4 text-ink-2">
                    Evidence uploaded by students, currently in faculty queue
                  </td>
                  <td className="py-3 px-4 text-warning-ink font-semibold">
                    Review Queue Only (Excluded from aggregate output)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-ink-2">
                    Self-Reported Drafts
                  </td>
                  <td className="py-3 px-4 font-bold">{data?.unverifiedSubmissions ?? "—"}</td>
                  <td className="py-3 px-4 text-ink-2">
                    Student self-claims without certified faculty approval
                  </td>
                  <td className="py-3 px-4 text-danger-ink font-bold">
                    Strictly Excluded from Department Metrics
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
