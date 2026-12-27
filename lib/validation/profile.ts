import "@/lib/validation/zod-config";
import { z } from "zod";
import { isoDay } from "@/lib/format";
import "@/lib/validation/messages";
import { Profile } from "@/types";

// z.url() alone accepts "javascript:" and "data:", which would run script from a public profile.
const webUrl = z
  .string()
  .max(200, "Web address is too long")
  .url("Must be a valid URL")
  .refine((v) => /^https?:\/\//i.test(v), "Use a web address starting with https://");

export const profileEditSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(60, "Name cannot exceed 60 characters"),
  slug: z
    .string()
    .min(3, "URL handle must be at least 3 characters")
    .max(30, "URL handle cannot exceed 30 characters")
    .regex(/^[a-z0-9-]+$/, "Only lowercase alphanumeric characters and hyphens allowed"),
  bio: z.string().max(500, "Bio cannot exceed 500 characters").optional().or(z.literal("")),
  programme: z.string().max(100).optional().or(z.literal("")),
  studyYear: z.coerce.number().min(1).max(5).optional(),
  skills: z.array(z.string().min(1).max(40)).max(30, "Add at most 30 skills").default([]),
  interests: z.array(z.string().min(1).max(40)).max(30, "Add at most 30 interests").default([]),
  visibility: z.enum(["private", "institution_only", "public"] as const).default("private"),
  githubUrl: webUrl.optional().or(z.literal("")),
  linkedinUrl: webUrl.optional().or(z.literal("")),
  websiteUrl: webUrl.optional().or(z.literal("")),
});

/** Rejects strings shaped like a date that are not one, such as 2026-02-30. */
function isRealDay(day: string): boolean {
  const time = Date.parse(`${day}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
}

export const achievementSubmissionSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  achievementType: z.enum([
    "hackathon",
    "competition",
    "research_paper",
    "open_source",
    "certification",
    "patent",
    "other",
  ]),
  achievedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine(isRealDay, "That date does not exist")
    .refine((day) => day <= isoDay(new Date()), "Choose today or an earlier date"),
  description: z.string().trim().min(10, "Please provide at least a brief description").max(1000),
  visibility: z.enum(["private", "institution_only", "public"] as const).default("private"),
  // Evidence attachment metadata
  evidenceFileName: z.string().max(255).optional(),
  evidenceMimeType: z
    .enum(["application/pdf", "image/png", "image/jpeg", "image/webp"])
    .optional(),
  evidenceFileSize: z
    .number()
    .max(10485760, "File size cannot exceed 10MB")
    .optional(),
  evidenceStoragePath: z.string().max(512).optional(),
  extraEvidence: z
    .array(
      z.object({
        name: z.string().min(1).max(255),
        mimeType: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
        size: z.number().max(10485760, "File size cannot exceed 10MB"),
        path: z.string().min(1).max(512),
      })
    )
    .max(4, "Attach at most 5 files")
    .optional(),
});

export type ProfileEditInput = z.infer<typeof profileEditSchema>;
export type AchievementSubmissionInput = z.infer<typeof achievementSubmissionSchema>;

/**
 * Calculates student profile completeness percentage.
 * Profiles are evaluated across core builder dimensions.
 */
export function calculateProfileCompleteness(
  profile: Partial<Profile>,
  achievementCount: number = 0
): { percentage: number; missingFields: string[] } {
  let score = 0;
  const missing: string[] = [];

  if (profile.display_name && profile.display_name.trim().length >= 2) {
    score += 20;
  } else {
    missing.push("Display Name");
  }

  if (profile.bio && profile.bio.trim().length >= 10) {
    score += 15;
  } else {
    missing.push("Bio / Builder Summary");
  }

  if (profile.programme && profile.study_year) {
    score += 15;
  } else {
    missing.push("Academic Affiliation & Year");
  }

  if (profile.skills && profile.skills.length >= 3) {
    score += 20;
  } else {
    missing.push("At least 3 core skills");
  }

  if (profile.github_url || profile.linkedin_url || profile.website_url) {
    score += 15;
  } else {
    missing.push("External Portfolio / GitHub Link");
  }

  if (achievementCount >= 1) {
    score += 15;
  } else {
    missing.push("At least 1 achievement submission");
  }

  return {
    percentage: Math.min(100, score),
    missingFields: missing,
  };
}
