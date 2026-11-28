"use client";

import { isDemoMode } from "@/lib/site";
import { useThrowAsync } from "@/components/department/use-load";
import { getDepartmentListsAction } from "@/lib/department/actions";
import type { VerifiedAchievementItem } from "@/lib/department/metrics";
import * as React from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Award,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Calendar,
  ShieldCheck,
  Search,
} from "lucide-react";
import { useShowMore } from "@/components/ui/show-more";


export default function DepartmentVerifiedAchievementsPage() {
  const [searchQuery, setSearchQuery] = React.useState("");

  const sample: VerifiedAchievementItem[] = [
    {
      id: "ach-1",
      student_name: "Aarav Sharma",
      programme: "B.Tech Computer Science & Engineering",
      study_year: 3,
      title: "Smart India Hackathon Finalist",
      achievement_type: "Hackathon",
      description: "National round finalist in IoT & Hardware track for low-power mesh sensor deployment.",
      achieved_on: "2025-10-15",
      verified_by: "Dr. Radhika Nair (Associate Professor)",
      evidence_file: "sih_finalist_certificate.pdf",
    },
    {
      id: "ach-2",
      student_name: "Sneha Patel",
      programme: "B.Tech Computer Science & Engineering",
      study_year: 3,
      title: "IEEE Conference Paper Acceptance",
      achievement_type: "Research Paper",
      description: "Peer-reviewed paper on LoRa telemetry packet recovery algorithms accepted at IEEE ANTS 2025.",
      achieved_on: "2025-12-04",
      verified_by: "Prof. K. Verma (Assistant Professor)",
      evidence_file: "ieee_paper_acceptance.pdf",
    },
    {
      id: "ach-3",
      student_name: "Vikram Rathi",
      programme: "B.Tech Electronics & Communication",
      study_year: 4,
      title: "Indian Patent Filing Published",
      achievement_type: "Patent",
      description: "Provisional patent application filed for dynamic reconfigurable antenna matching network.",
      achieved_on: "2026-01-14",
      verified_by: "Dr. Anand Joshi (Professor)",
      evidence_file: "cbr_patent_filing_receipt.pdf",
    },
    {
      id: "ach-4",
      student_name: "Priya Mehra",
      programme: "B.Tech Computer Science & Engineering",
      study_year: 4,
      title: "State Innovation Summit First Prize",
      achievement_type: "Competition",
      description: "First place in State Sustainability Hackathon for campus automated food waste intelligence.",
      achieved_on: "2025-11-28",
      verified_by: "Dr. Radhika Nair (Associate Professor)",
      evidence_file: "state_summit_winner_cert.pdf",
    },
  ];

  const [live, setLive] = React.useState<VerifiedAchievementItem[]>([]);
  const fail = useThrowAsync();
  React.useEffect(() => {
    if (!isDemoMode) getDepartmentListsAction().then((r) => setLive(r.achievements)).catch(fail);
  }, [fail]);
  const achievements = isDemoMode ? sample : live;

  const filtered = achievements.filter(
    (a) =>
      !searchQuery ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.achievement_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Render a page at a time; filters still search everything.
  const { visible, more } = useShowMore(filtered);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <Link
            href="/dashboard/department"
            className="text-xs font-semibold text-link hover:text-link flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Department Pulse</span>
          </Link>
          <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight mt-1">
            Verified Student Credentials
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Faculty-certified achievements with linked evidence files permanently recorded in the institutional record
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-success-ink bg-success-soft px-3 py-1.5 rounded-lg border border-success-line font-semibold">
          <ShieldCheck className="h-4 w-4 text-success-ink" />
          <span>Accreditation Ready (NBA/NAAC)</span>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input
            type="text"
            aria-label="Search credentials, students, types"
            placeholder="Search credentials, students, types..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {/* Cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((item) => (
          <Card key={item.id} className="border-hairline shadow-xs flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="text-xs uppercase font-bold text-link border-action/30">
                  {item.achievement_type}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-success-ink bg-success-soft px-2 py-0.5 rounded-full border border-success-line">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Faculty Verified</span>
                </span>
              </div>

              <CardTitle className="text-base font-bold text-ink mt-2">
                {item.title}
              </CardTitle>
              <CardDescription className="text-xs text-ink-2">
                Student: <span className="font-semibold text-ink">{item.student_name}</span> ({item.programme})
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3 pt-0 text-xs">
              <p className="text-ink-2 leading-relaxed">
                {item.description}
              </p>

              <div className="rounded-lg bg-fill p-2.5 border border-hairline space-y-1 text-xs text-ink-2">
                <p className="font-semibold text-ink">Verification Certificate:</p>
                <div className="flex items-center gap-2 text-link font-medium">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{item.evidence_file}</span>
                </div>
                <p className="text-xs text-ink-2 pt-0.5">
                  Verified by: {item.verified_by}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-hairline text-xs text-ink-2">
                <span>Achieved on {new Date(item.achieved_on).toLocaleDateString()}</span>
                <span className="text-success-ink font-semibold">Audited in Department Record</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {more}
    </div>
  );
}
