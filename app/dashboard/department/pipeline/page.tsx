"use client";

import { isDemoMode } from "@/lib/site";
import { useThrowAsync } from "@/components/department/use-load";
import { ReassignMentor } from "@/components/department/reassign-mentor";
import { getAssignableMentorsAction, getDepartmentListsAction } from "@/lib/department/actions";
import type { PipelineProject } from "@/lib/department/metrics";
import * as React from "react";
import { useShowMore } from "@/components/ui/show-more";
import Link from "next/link";
import { StageBadge } from "@/components/ui/stage-badge";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  FolderGit2,
  ArrowLeft,
  ExternalLink,
  Search,
  Filter,
} from "lucide-react";
import { LifecycleStage } from "@/types";


export default function DepartmentPipelinePage() {
  const [filterStage, setFilterStage] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const sample: PipelineProject[] = [
    {
      id: "mock-project-aeromesh",
      title: "AeroMesh: Decentralized Drone Telemetry Network",
      current_stage: "prototype",
      mentor_name: "Dr. Radhika Nair",
      student_lead: "Aarav Sharma",
      team_size: 3,
      status: "Active",
      technology_stack: ["Embedded C++", "LoRaWAN", "Next.js"],
    },
    {
      id: "mock-project-biosync",
      title: "BioSync: Optical Muscle Activation Sensor",
      current_stage: "idea",
      mentor_name: "Prof. K. Verma",
      student_lead: "Aarav Sharma",
      team_size: 1,
      status: "Active",
      technology_stack: ["Analog Circuits", "Python", "ARM Cortex"],
    },
    {
      id: "proj-waste-mgmt",
      title: "Campus Food Waste Intelligence",
      current_stage: "pilot",
      mentor_name: "Dr. Anand Joshi",
      student_lead: "Priya Mehra",
      team_size: 4,
      status: "Active",
      technology_stack: ["Computer Vision", "Python", "Raspberry Pi"],
    },
    {
      id: "proj-micro-inverter",
      title: "Autonomous Solar Micro-Inverter",
      current_stage: "launched",
      mentor_name: "Prof. Sunita Rao",
      student_lead: "Karan Mehta",
      team_size: 2,
      status: "Operational",
      technology_stack: ["Power Electronics", "MATLAB", "STM32"],
    },
    {
      id: "proj-lib-occ",
      title: "Smart Library Occupancy Predictor",
      current_stage: "validation",
      mentor_name: "Dr. Radhika Nair",
      student_lead: "Sneha Patel",
      team_size: 2,
      status: "Active",
      technology_stack: ["FastAPI", "Next.js", "PostgreSQL"],
    },
  ];

  const [live, setLive] = React.useState<PipelineProject[]>([]);
  const fail = useThrowAsync();
  const [mentors, setMentors] = React.useState<{ id: string; display_name: string }[]>([]);
  React.useEffect(() => {
    getAssignableMentorsAction().then(setMentors).catch(() => {});
  }, []);
  React.useEffect(() => {
    if (!isDemoMode) getDepartmentListsAction().then((r) => setLive(r.projects)).catch(fail);
  }, [fail]);
  const projects = isDemoMode ? sample : live;

  const filtered = projects.filter((p) => {
    const matchesStage = filterStage === "all" || p.current_stage === filterStage;
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.student_lead.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mentor_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesSearch;
  });

  // Rendering thousands of rows at once is slow; the filters still search all of them.
  const { visible, more } = useShowMore(filtered, 50);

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
            Department Project Pipeline
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Full visibility into ongoing student innovation projects across all 5 lifecycle stages
          </p>
        </div>

        <span className="text-xs font-bold text-link bg-action/10 px-3 py-1 rounded-full">
          {projects.length} Active Projects
        </span>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {["all", "idea", "prototype", "validation", "pilot", "launched"].map((stage) => (
            <button
              key={stage}
              onClick={() => setFilterStage(stage)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                filterStage === stage
                  ? "bg-action text-on-action shadow-xs"
                  : "bg-surface border border-hairline text-ink-2 hover:bg-fill-2"
              }`}
            >
              {stage}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input
            type="text"
            aria-label="Search projects or leads"
            placeholder="Search projects or leads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-fill border-b border-hairline text-ink-2 font-semibold uppercase text-xs">
            <tr>
              <th className="py-3 px-4">Project Title</th>
              <th className="py-3 px-4">Current Stage</th>
              <th className="py-3 px-4">Lead Student</th>
              <th className="py-3 px-4">Assigned Mentor</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline text-ink">
            {visible.map((p) => (
              <tr key={p.id} className="hover:bg-fill">
                <td className="py-3 px-4 font-semibold text-ink">
                  {p.title}
                </td>
                <td className="py-3 px-4">
                  <StageBadge stage={p.current_stage} />
                </td>
                <td className="py-3 px-4">{p.student_lead}</td>
                <td className="py-3 px-4 text-ink-2 font-medium">
                  <ReassignMentor projectId={p.id} title={p.title} current={p.mentor_name} mentors={mentors} />
                </td>
                <td className="py-3 px-4">
                  <Badge variant="secondary" className="text-xs">
                    {p.status}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-right">
                  <ButtonLink href={`/dashboard/student/projects/${p.id}`} variant="tertiary" size="sm" chevron={false} className="gap-1.5">
                      <span>Inspect</span>
                      <ExternalLink className="h-3 w-3" />
                    </ButtonLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {more}
    </div>
  );
}
