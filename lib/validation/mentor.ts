import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";

export const stageReviewDecisionSchema = z.object({
  requestId: z.guid("Invalid stage request ID").or(z.string().min(3).max(64)),
  decision: z.enum(["approved", "changes_requested", "rejected"] as const),
  feedback: z
    .string()
    .min(10, "Mentor feedback must be at least 10 characters to ensure constructive guidance")
    .max(2000, "Feedback cannot exceed 2000 characters"),
});

export const achievementReviewDecisionSchema = z.object({
  achievementId: z.guid("Invalid achievement ID").or(z.string().min(3).max(64)),
  decision: z.enum(["verified", "changes_requested", "rejected"] as const),
  feedback: z
    .string()
    .min(5, "Review feedback must be at least 5 characters")
    .max(1000, "Feedback cannot exceed 1000 characters"),
});

export type StageReviewDecisionInput = z.infer<typeof stageReviewDecisionSchema>;
export type AchievementReviewDecisionInput = z.infer<typeof achievementReviewDecisionSchema>;
