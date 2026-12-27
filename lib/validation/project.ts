import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";
import { idSchema } from "@/lib/validation/id";
import { LifecycleStage } from "@/types";

import { STAGES_ORDER, STAGE_META } from "@/lib/stages";
export { STAGES_ORDER, STAGE_META };

/**
 * Returns the expected next stage in the lifecycle or null if at final stage.
 */
export function getNextStage(current: LifecycleStage): LifecycleStage | null {
  const currentIndex = STAGES_ORDER.indexOf(current);
  if (currentIndex === -1 || currentIndex >= STAGES_ORDER.length - 1) {
    return null;
  }
  return STAGES_ORDER[currentIndex + 1]!;
}

/**
 * Validates strict sequential stage progression.
 * Direct jumps (e.g. Idea -> Pilot) are invalid.
 */
export function isValidStageProgression(
  fromStage: LifecycleStage,
  toStage: LifecycleStage
): boolean {
  const fromIdx = STAGES_ORDER.indexOf(fromStage);
  const toIdx = STAGES_ORDER.indexOf(toStage);
  return toIdx === fromIdx + 1;
}

export const projectCreationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),
  problemStatement: z
    .string()
    .trim()
    .min(20, "Please provide a detailed problem statement (minimum 20 characters)")
    .max(2000),
  solutionDescription: z
    .string()
    .trim()
    .min(20, "Please provide a detailed solution description (minimum 20 characters)")
    .max(2000),
  expectedOutcome: z
    .string()
    .max(1000)
    .optional()
    .or(z.literal("")),
  technologyStack: z
    .array(z.string().min(1).max(40))
    .min(1, "Specify at least one primary technology or framework")
    .max(20, "List at most 20 technologies"),
  visibility: z.enum(["private", "institution_only", "public"] as const).default("private"),
  status: z.enum(["draft", "submitted", "active"] as const).default("submitted"),
  mentorId: idSchema("Invalid mentor selection").optional().or(z.literal("")),
  departmentId: z.guid("Department is required"),
  institutionId: z.guid("Institution is required"),
});

export const stageTransitionRequestSchema = z.object({
  projectId: idSchema(),
  fromStage: z.enum(["idea", "prototype", "validation", "pilot", "launched"] as const),
  toStage: z.enum(["idea", "prototype", "validation", "pilot", "launched"] as const),
  progressDescription: z
    .string()
    .trim()
    .min(20, "Please explain what was achieved in this stage (min 20 characters)")
    .max(2000),
  studentNotes: z.string().max(1000).optional().or(z.literal("")),
  // Supporting evidence
  evidenceFileName: z
    .string({ error: "Attach a file that shows your work" })
    .min(1, "Attach a file that shows your work")
    .max(255),
  evidenceMimeType: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
  evidenceFileSize: z.number().max(10485760, "Evidence file cannot exceed 10MB"),
  evidenceStoragePath: z.string().min(1).max(512),
});

export type ProjectCreationInput = z.infer<typeof projectCreationSchema>;
export type StageTransitionRequestInput = z.infer<typeof stageTransitionRequestSchema>;
