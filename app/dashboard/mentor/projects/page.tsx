"use client";

import * as React from "react";
import Link from "next/link";
import { Milestones } from "@/components/projects/milestones";
import { ProjectFeedback } from "@/components/projects/project-feedback";
import { getMentorAssignedProjectsAction } from "@/lib/mentor/actions";
import { Project } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { StageMeter } from "@/components/ui/stage-meter";
import { StageFilter, type StageFilterValue } from "@/components/ui/stage-filter";
import { countByStage, filterByStage } from "@/lib/stage-summary";
import {
  FolderGit2,
  ArrowLeft,
  ExternalLink,
  Search,
  Layers,
  Sparkles,
} from "lucide-react";
import { useShowMore } from "@/components/ui/show-more";
import { useLoad } from "@/lib/hooks";
import { formatDate } from "@/lib/format";

export default function MentorProjectsPage() {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [loading, setLoading] = React.useState(true);
  // Loaded only once a card is opened.
  const [milestonesFor, setMilestones] = React.useState<string[]>([]);
  const setMilestonesFor = (id: string) => setMilestones((all) => (all.includes(id) ? all : [...all, id]));
  const [searchQuery, setSearchQuery] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState<StageFilterValue>("all");

  useLoad(React.useCallback(async () => {
    setLoading(true);
    setProjects(await getMentorAssignedProjectsAction());
    setLoading(false);
  }, []));

  const filtered = filterByStage(projects, stageFilter).filter(
    (p) =>
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.problem_statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technology_stack.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const stageCounts = countByStage(projects);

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
            Assigned Student Projects
          </h1>
          <p className="text-xs text-ink-2 mt-0.5">
            Active department innovation projects under your mentorship supervision
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
          <input
            type="text"
            aria-label="Search assigned projects"
            placeholder="Search assigned projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
          />
        </div>
      </div>

      {!loading && projects.length > 0 && (
        <StageFilter value={stageFilter} counts={stageCounts} onChange={setStageFilter} />
      )}

      {loading ? (
        <div className="py-16 text-center text-xs text-ink-2">
          Loading assigned projects...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-hairline bg-fill space-y-2">
          <FolderGit2 className="h-8 w-8 text-ink-2 mx-auto" />
          <h3 className="text-sm font-bold text-ink">No Projects Found</h3>
          <p className="text-xs text-ink-2">
            No projects matched your search criteria.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((proj) => (
            <Card key={proj.id} className="hover:border-action/30 transition-all shadow-xs flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <StageBadge stage={proj.current_stage} />
                  <Badge variant="secondary" className="text-xs capitalize">
                    {proj.visibility.replace("_", " ")}
                  </Badge>
                </div>

                <CardTitle className="mt-2 text-base font-bold text-ink">
                  {proj.title}
                </CardTitle>
                <StageMeter stage={proj.current_stage} className="mt-2" />
                <CardDescription className="text-xs text-ink-2 line-clamp-2 mt-1">
                  {proj.problem_statement}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                <div className="flex flex-wrap gap-1">
                  {proj.technology_stack.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-fill-2 px-2 py-0.5 text-xs font-medium text-ink-2"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-hairline">
                  <span className="text-xs text-ink-2">
                    Updated {formatDate(proj.updated_at)}
                  </span>

                  <ButtonLink href={`/dashboard/student/projects/${proj.id}`} variant="tertiary" size="sm" chevron={false} className="gap-1.5">
                      <span>Inspect Workspace</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </ButtonLink>
                </div>

                <details className="text-xs" onToggle={(e) => e.currentTarget.open && setMilestonesFor(proj.id)}>
                  <summary className="cursor-pointer py-1 font-semibold text-link">Milestones</summary>
                  <div className="mt-2">{milestonesFor.includes(proj.id) && <Milestones projectId={proj.id} readOnly />}</div>
                </details>

                <details className="text-xs">
                  <summary className="cursor-pointer py-1 font-semibold text-link">Feedback for the team</summary>
                  <div className="mt-2">
                    <ProjectFeedback projectId={proj.id} canWrite />
                  </div>
                </details>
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
