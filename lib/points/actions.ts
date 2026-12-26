"use server";

import { isDemoMode } from "@/lib/site";
import { demo, demoId } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";
import {
  awardPointsSchema,
  calculateTotalPoints,
  type AwardPointsInput,
} from "@/lib/validation/points";
import { ProjectPoint } from "@/types";

export interface PointsActionResult {
  success: boolean;
  error?: string;
  pointId?: string;
  totalPoints?: number;
}

/**
 * Awards gamified project points for verified activities.
 * Enforces server-side authorization and strict duplicate prevention.
 */
export async function awardProjectPointsAction(
  input: AwardPointsInput
): Promise<PointsActionResult> {
  const parseResult = awardPointsSchema.safeParse(input);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid points data",
    };
  }

  const { projectId, userId, points, reason, sourceType, sourceId } = parseResult.data;

  if (isDemoMode) {
    const list = demo.points[projectId] ?? [];
    if (sourceId && list.some((x) => x.user_id === userId && x.source_type === sourceType && x.source_id === sourceId)) {
      return { success: false, error: "Points have already been awarded for this verified activity." };
    }
    const record: ProjectPoint = { id: demoId("pt"), project_id: projectId, user_id: userId, points, reason, source_type: sourceType, source_id: sourceId || null, created_at: new Date().toISOString() };
    demo.points[projectId] = [record, ...list];
    return { success: true, pointId: record.id, totalPoints: calculateTotalPoints(demo.points[projectId]) };
  }

  // Live points are written only by the database when a mentor approves a stage.
  return { success: false, error: "Points are awarded automatically when a stage is approved." };
}

/**
 * Retrieves all points and calculated total for a specific project.
 */
export async function getProjectPointsAction(projectId: string): Promise<{
  total: number;
  points: ProjectPoint[];
}> {
  if (isDemoMode) {
    const list = demo.points[projectId] ?? [];
    return { total: calculateTotalPoints(list), points: list };
  }

  const supabase = createClient();

  const { data: dbPoints, error } = await supabase
    .from("project_points")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  orThrow({ data: dbPoints, error });
  if (!dbPoints?.length) {
    return { total: 0, points: [] };
  }

  return {
    total: calculateTotalPoints(dbPoints as ProjectPoint[]),
    points: dbPoints as ProjectPoint[],
  };
}
