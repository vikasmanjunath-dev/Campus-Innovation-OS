import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";
import { idSchema } from "@/lib/validation/id";
import { ProjectPoint, PointSourceType } from "@/types";

export const POINT_VALUES: Record<PointSourceType, number> = {
  project_created: 10,
  stage_transition_approved: 25,
  achievement_verified: 15,
  contributor_added: 5,
};

export const POINT_LABELS: Record<PointSourceType, string> = {
  project_created: "Project Initiated",
  stage_transition_approved: "Stage Progression Approved",
  achievement_verified: "Verified Achievement",
  contributor_added: "Collaborator Joined Team",
};

export const awardPointsSchema = z.object({
  projectId: idSchema("Invalid project ID"),
  userId: idSchema("Invalid user ID"),
  points: z.number().int().positive("Points must be positive"),
  reason: z.string().min(3, "Reason must be at least 3 characters").max(200),
  sourceType: z.enum([
    "project_created",
    "stage_transition_approved",
    "achievement_verified",
    "contributor_added",
  ] as const),
  sourceId: idSchema().optional().nullable(),
});

export type AwardPointsInput = z.infer<typeof awardPointsSchema>;

export function calculateTotalPoints(pointsList: ProjectPoint[]): number {
  return pointsList.reduce((acc, curr) => acc + (curr.points || 0), 0);
}
