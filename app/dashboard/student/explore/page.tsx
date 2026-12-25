"use client";

import * as React from "react";
import { useLoad } from "@/lib/hooks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StageBadge } from "@/components/ui/stage-badge";
import { useShowMore } from "@/components/ui/show-more";
import { exploreProjectsAction, type ExploreProject } from "@/lib/project/explore";

export default function ExplorePage() {
  const [projects, setProjects] = React.useState<ExploreProject[] | null>(null);
  const [query, setQuery] = React.useState("");
  useLoad(React.useCallback(() => exploreProjectsAction().then(setProjects), []));
  const q = query.trim().toLowerCase();
  const matches = (projects ?? []).filter((p) =>
    `${p.title} ${p.problem_statement} ${p.technology_stack.join(" ")}`.toLowerCase().includes(q)
  );
  const { visible, more } = useShowMore(matches, 12);

  return (
    <div className="space-y-5">
      <div className="space-y-3 border-b border-hairline pb-4">
        <h1 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Explore projects</h1>
        <p className="text-xs text-ink-2">Work your department has chosen to share.</p>
        <input maxLength={100}
          type="search"
          aria-label="Search projects"
          placeholder="Search by title, problem or technology"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-hairline bg-surface px-3 py-1.5 text-sm text-ink"
        />
      </div>
      {projects === null && <p className="text-sm text-ink-2">Loading…</p>}
      {projects !== null && matches.length === 0 && <p className="text-sm text-ink-2">No shared projects found.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((p) => (
          <Card key={p.id}>
            <CardHeader>
              <StageBadge stage={p.current_stage} />
              <CardTitle className="text-base">{p.title}</CardTitle>
              <CardDescription className="line-clamp-3 text-xs">{p.problem_statement}</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-ink-2">{p.technology_stack.join(" · ")}</CardContent>
          </Card>
        ))}
      </div>
      {more}
    </div>
  );
}
