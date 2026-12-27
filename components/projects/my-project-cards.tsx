"use client";

import { useThrowAsync } from "@/components/department/use-load";
import * as React from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StageBadge } from "@/components/ui/stage-badge";
import { getMyProjectsAction } from "@/lib/project/actions";

type Mine = Awaited<ReturnType<typeof getMyProjectsAction>>;

/** The signed-in student's latest projects, for the live dashboard. */
export function MyProjectCards() {
  const [projects, setProjects] = React.useState<Mine | null>(null);
  const fail = useThrowAsync();
  React.useEffect(() => {
    getMyProjectsAction().then(setProjects, fail);
  }, [fail]);

  if (!projects) return <p className="text-xs text-ink-2">Loading projects…</p>;
  if (!projects.length) {
    return (
      <p className="rounded-xl bg-surface p-6 text-sm text-ink-2 shadow-rest">
        No projects yet. <Link href="/dashboard/student/projects" className="text-link hover:underline">Create your first project</Link>.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {projects.slice(0, 3).map((p) => (
        <Link key={p.id} href={`/dashboard/student/projects/${p.id}`} className="block">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
                <StageBadge stage={p.current_stage} />
                <span>Mentor: {p.mentor_name ?? (p.mentor_id ? "Assigned" : "Not assigned")}</span>
                {p.pending_review && <Badge variant="pending">In review</Badge>}
                {p.status === "archived" && <Badge variant="secondary">Archived</Badge>}
                {p.status === "draft" && <Badge variant="secondary">Draft</Badge>}
              </div>
              <CardTitle className="text-base">{p.title}</CardTitle>
              <CardDescription className="line-clamp-2 text-xs">{p.problem_statement}</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
