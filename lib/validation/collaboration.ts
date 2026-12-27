import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";
import { idSchema } from "@/lib/validation/id";

export const inviteCollaboratorSchema = z.object({
  projectId: idSchema("Invalid project ID"),
  inviteeId: idSchema("Invalid student ID"),
  contributionRole: z
    .string()
    .trim()
    .min(2, "Contribution role must be at least 2 characters")
    .max(60, "Role cannot exceed 60 characters"),
  message: z.string().max(500, "Message cannot exceed 500 characters").optional().or(z.literal("")),
});

export const respondInvitationSchema = z.object({
  invitationId: idSchema("Invalid invitation ID"),
  decision: z.enum(["accepted", "declined"] as const),
});

export const publishOpportunitySchema = z.object({
  projectId: idSchema("Invalid project ID"),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Please provide a detailed description (minimum 20 characters)")
    .max(1500, "Description cannot exceed 1500 characters"),
  requiredSkills: z
    .array(z.string().min(1).max(40))
    .min(1, "Please specify at least one required skill")
    .max(10, "Cannot specify more than 10 skills"),
  spotsAvailable: z
    .number()
    .int()
    .min(1, "At least 1 spot must be open")
    .max(10, "Cannot exceed 10 spots per posting"),
  expectedContribution: z
    .string()
    .trim()
    .min(10, "Describe expected contribution (minimum 10 characters)")
    .max(600, "Contribution description cannot exceed 600 characters"),
});

export const applyOpportunitySchema = z.object({
  opportunityId: idSchema("Invalid opportunity ID"),
  statement: z
    .string()
    .trim()
    .min(20, "Statement of interest must be at least 20 characters")
    .max(1000, "Statement cannot exceed 1000 characters"),
});

export const respondApplicationSchema = z.object({
  applicationId: idSchema("Invalid application ID"),
  decision: z.enum(["accepted", "rejected"] as const),
});

export type InviteCollaboratorInput = z.infer<typeof inviteCollaboratorSchema>;
export type RespondInvitationInput = z.infer<typeof respondInvitationSchema>;
export type PublishOpportunityInput = z.infer<typeof publishOpportunitySchema>;
export type ApplyOpportunityInput = z.infer<typeof applyOpportunitySchema>;
export type RespondApplicationInput = z.infer<typeof respondApplicationSchema>;
