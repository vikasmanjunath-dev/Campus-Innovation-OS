"use client";

import * as React from "react";
import { isDemoMode } from "@/lib/site";
import { getDepartmentListsAction } from "@/lib/department/actions";
import { SAMPLE_PROJECTS } from "@/lib/department/sample";
import type { PipelineProject } from "@/lib/department/metrics";
import { useThrowAsync } from "@/components/department/use-load";

/** Department projects: the sample set in demo mode, else loaded once; `loading` until the first answer. */
export function useStageProjects(): { projects: PipelineProject[]; loading: boolean } {
  const [live, setLive] = React.useState<PipelineProject[] | null>(null);
  const fail = useThrowAsync();
  React.useEffect(() => {
    if (!isDemoMode) getDepartmentListsAction().then((r) => setLive(r.projects)).catch(fail);
  }, [fail]);
  return {
    loading: !isDemoMode && live === null,
    projects: isDemoMode ? SAMPLE_PROJECTS : (live ?? []),
  };
}
