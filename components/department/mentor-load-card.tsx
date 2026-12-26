"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { MentorLoadTable } from "@/components/department/mentor-load-table";
import { useStageProjects } from "@/components/department/use-stage-projects";

/** Loads the department's projects and shows how each mentor's load spreads across the stages. */
export function MentorLoadCard() {
  const { projects, loading } = useStageProjects();
  return (
    <Card className="border-hairline shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold text-ink">Mentor load by stage</CardTitle>
        <CardDescription className="text-xs text-ink-2">
          Active projects each mentor supervises, and how many have gone quiet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? <p className="text-xs text-ink-2">Loading projects…</p> : <MentorLoadTable projects={projects} />}
      </CardContent>
    </Card>
  );
}
