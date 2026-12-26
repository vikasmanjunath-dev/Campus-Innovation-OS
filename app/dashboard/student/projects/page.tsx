"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getMyProjectsAction } from "@/lib/project/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { CreateProjectModal } from "@/components/projects/create-project-modal";
import {
  FolderGit2,
  PlusCircle,
  Search,
  ArrowRight,
  Clock,
  Layers,
  Sparkles,
} from "lucide-react";
import { LifecycleStage } from "@/types";
import { useLoad } from "@/lib/hooks";

interface ProjectSummary {
  id: string;
  title: string;
  problem_statement: string;
  current_stage: LifecycleStage;
  mentor_name: string;
  team_size: number;
  status: "active" | "draft" | "submitted";
  technology_stack: string[];
  pending_review?: boolean;
  points?: number;
}

export default function StudentProjectsPage() {
  return (
    <React.Suspense fallback={null}>
      <StudentProjects />
    </React.Suspense>
  );
}

function StudentProjects() {
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [filterStage, setFilterStage] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const router = useRouter();
  const wantsNew = useSearchParams().get("new") === "1";
  const [loaded, setProjects] = React.useState<(ProjectSummary & { approvals?: number })[] | null>(null);
  const projects = loaded ?? [];
  const load = React.useCallback(
    () => getMyProjectsAction().then((rows) =>
      setProjects(
        rows.map((p) => ({
          id: p.id,
          title: p.title,
          problem_statement: p.problem_statement,
          current_stage: p.current_stage,
          mentor_name: p.mentor_name ?? "Not assigned",
          team_size: p.team_size ?? 1,
          status: p.status === "archived" ? "draft" : p.status,
          technology_stack: p.technology_stack,
          points: p.points,
          pending_review: p.pending_review,
          approvals: p.approvals,
        }))
      )
    ),
    []
  );
  useLoad(load);
  // The command palette links here with ?new=1
  const createOpen = showCreateModal || wantsNew;
  const closeCreate = () => {
    setShowCreateModal(false);
    if (wantsNew) router.replace("/dashboard/student/projects");
  };

  const filtered = projects.filter((p) => {
    const matchesFilter = filterStage === "all" || p.current_stage === filterStage;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.problem_statement.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight">
            Idea-to-Impact Projects
          </h1>
          <p className="text-xs text-ink-2 mt-1">
            Evidence-backed project lifecycle tracking from initial concept to institutional launch.
          </p>
        </div>

        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs h-9 gap-1.5 shadow-xs"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create New Project</span>
        </Button>
      </div>

      {/* Creation Modal */}
      {createOpen && (
          <CreateProjectModal
            onCancel={closeCreate}
            onSuccess={(projectId) => {
            setShowCreateModal(false);
            router.push(`/dashboard/student/projects/${projectId}`);
          }}
          />
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold uppercase text-ink-2">
              Total Active Projects
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-ink flex items-center justify-between">
              <span>{loaded ? projects.length : "—"}</span>
              <Layers className="h-5 w-5 text-link" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Across {new Set(projects.map((p) => p.current_stage)).size} lifecycle stages
          </CardContent>
        </Card>

        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold uppercase text-ink-2">
              Stage Transitions in Flight
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-warning-ink flex items-center justify-between">
              <span>{projects.filter((p) => p.pending_review).length}</span>
              <Clock className="h-5 w-5 text-warning-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Awaiting faculty mentor review decisions
          </CardContent>
        </Card>

        <Card className="border-hairline shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-semibold uppercase text-ink-2">
              Approved Progression History
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-success-ink flex items-center justify-between">
              <span>{projects.reduce((n, p) => n + (p.approvals ?? 0), 0)}</span>
              <Sparkles className="h-5 w-5 text-success-ink" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-ink-2">
            Stages verified and recorded in audit trail
          </CardContent>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {["all", "idea", "prototype", "validation", "pilot", "launched"].map((stage) => (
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
              {stage}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input
            type="text"
            aria-label="Search projects"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {/* Project Cards List */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <p role="status" className="col-span-full rounded-xl border border-dashed border-hairline p-6 text-center text-sm text-ink-2">
            {!loaded
              ? "Loading your projects…"
              : projects.length === 0
                ? "You have no projects yet. Create one to start at the Idea stage."
                : "No projects match this search and stage."}
          </p>
        )}
        {filtered.map((proj) => (
          <Card key={proj.id} className="hover:border-action/30 transition-all shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StageBadge stage={proj.current_stage} />
                  <span className="text-xs text-ink-2">•</span>
                  <span className="text-xs text-ink-2 font-medium">
                    Mentor: {proj.mentor_name}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {typeof proj.points === "number" && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-xs font-bold text-warning-ink border border-warning-line">
                      <Sparkles className="h-3 w-3 text-warning-ink" />
                      <span>{proj.points} pts</span>
                    </span>
                  )}
                  {proj.pending_review && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-ink border border-warning-line">
                      <Clock className="h-3 w-3" />
                      <span>Review Pending</span>
                    </span>
                  )}
                  <Badge variant="secondary" className="text-xs">
                    Team ({proj.team_size})
                  </Badge>
                </div>
              </div>

              <CardTitle className="mt-2 text-base font-bold text-ink">
                <Link
                  href={`/dashboard/student/projects/${proj.id}`}
                  className="hover:text-link transition-colors"
                >
                  {proj.title}
                </Link>
              </CardTitle>
              <CardDescription className="text-xs">
                {proj.problem_statement}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
                <div className="flex flex-wrap gap-1.5">
                  {proj.technology_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-fill-2 px-2 py-0.5 text-xs font-medium text-ink-2"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <ButtonLink href={`/dashboard/student/projects/${proj.id}`} variant="tertiary" size="sm" chevron={false} className="gap-1.5">
                    <span>Open Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </ButtonLink>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
