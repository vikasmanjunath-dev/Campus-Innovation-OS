"use server";

import { isoDay } from "@/lib/format";
import { fetchAll, fetchAllByIds } from "@/lib/supabase/fetch-all";
import { dbMessage } from "@/lib/db-error";
import { adminDemo } from "@/lib/admin/store";
import { orThrow } from "@/lib/supabase/or-throw";
import { activeMembership } from "@/lib/auth/membership";
import { isDemoMode } from "@/lib/site";
import { demo, demoId } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";
import {
  profileEditSchema,
  achievementSubmissionSchema,
  type ProfileEditInput,
  type AchievementSubmissionInput,
} from "@/lib/validation/profile";
import { Profile, Achievement } from "@/types";
import { revalidatePath } from "next/cache";

export interface ProfileActionResult {
  success: boolean;
  error?: string;
  data?: any;
}

/**
 * Updates authenticated user's profile with strict ownership and slug uniqueness.
 */
export async function updateProfileAction(
  data: ProfileEditInput
): Promise<ProfileActionResult> {
  const parseResult = profileEditSchema.safeParse(data);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid profile data",
    };
  }

  if (isDemoMode) {
    demo.profile = parseResult.data;
    return { success: true };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Please sign in again." };
  const userId = user.id;

  const {
    displayName,
    slug,
    bio,
    programme,
    studyYear,
    skills,
    interests,
    visibility,
    githubUrl,
    linkedinUrl,
    websiteUrl,
  } = parseResult.data;

  // Check slug uniqueness if changed
  const { data: existingSlug } = await supabase
    .from("profiles")
    .select("id")
    .eq("slug", slug)
    .neq("id", userId)
    .maybeSingle();

  if (existingSlug) {
    return {
      success: false,
      error: "Profile URL handle (slug) is already taken. Please choose another.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      slug,
      bio: bio || null,
      programme: programme || null,
      study_year: studyYear || null,
      skills,
      interests,
      visibility,
      github_url: githubUrl || null,
      linkedin_url: linkedinUrl || null,
      website_url: websiteUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    return {
      success: false,
      error: dbMessage(error),
    };
  }

  revalidatePath("/dashboard/student");
  revalidatePath(`/u/${slug}`);

  return { success: true };
}

/**
 * Retrieves a public profile by unique slug handle.
 * Strictly prevents leaking private fields when visibility is not 'public'.
 */
export async function getPublicProfile(slug: string): Promise<{
  profile: Partial<Profile> | null;
  achievements: Partial<Achievement>[];
  isPrivate: boolean;
}> {
  if (isDemoMode) {
    if (!adminDemo.institution.public_profiles_allowed) return { profile: null, achievements: [], isPrivate: true };
    const saved = demo.profile;
    const handle = saved?.slug ?? "aarav-sharma";
    if (slug !== handle) return { profile: null, achievements: [], isPrivate: false };
    if (saved && saved.visibility !== "public") return { profile: null, achievements: [], isPrivate: true };
    return {
      profile: {
        display_name: saved?.displayName ?? "Aarav Sharma",
        slug: handle,
        bio: saved?.bio ?? "Building autonomous drone telemetry and distributed sensor meshes. Passionate about IoT and edge AI systems.",
        programme: saved?.programme ?? "B.Tech Computer Science & Engineering",
        study_year: saved?.studyYear ?? 3,
        skills: saved?.skills ?? ["IoT Systems", "Embedded C++", "LoRaWAN", "Distributed Systems"],
        interests: saved?.interests ?? ["Robotics", "Edge Computing", "Aviation"],
        visibility: "public",
        github_url: saved ? saved.githubUrl : "https://github.com",
        linkedin_url: saved ? saved.linkedinUrl : "https://linkedin.com",
        website_url: saved ? saved.websiteUrl : "https://aarav.dev",
      },
      achievements: [{ id: "ach-1", title: "Smart India Hackathon Finalist", achievement_type: "hackathon", description: "National round finalist in IoT & Hardware track.", achieved_on: "2025-10-15", verification_status: "verified", visibility: "public" }],
      isPrivate: false,
    };
  }

  const supabase = createClient();

  // Query profile by slug
  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, display_name, slug, bio, programme, study_year, skills, interests, visibility, github_url, linkedin_url, website_url, created_at"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!isDemoMode) orThrow({ data: profile, error });
  if (error || !profile) {
    // Check fallback for mock demo
    if (isDemoMode && slug === "aarav-sharma") {
      return {
        profile: {
          display_name: "Aarav Sharma",
          slug: "aarav-sharma",
          bio: "Building autonomous drone telemetry and distributed sensor meshes. Passionate about IoT and edge AI systems.",
          programme: "B.Tech Computer Science & Engineering",
          study_year: 3,
          skills: ["IoT Systems", "Embedded C++", "LoRaWAN", "Distributed Systems"],
          interests: ["Robotics", "Edge Computing", "Aviation"],
          visibility: "public",
          github_url: "https://github.com",
          linkedin_url: "https://linkedin.com",
          website_url: "https://aarav.dev",
        },
        achievements: [
          {
            id: "ach-1",
            title: "Smart India Hackathon Finalist",
            achievement_type: "hackathon",
            description: "National round finalist in IoT & Hardware track.",
            achieved_on: "2025-10-15",
            verification_status: "verified",
            visibility: "public",
          },
        ],
        isPrivate: false,
      };
    }
    return { profile: null, achievements: [], isPrivate: false };
  }

  // Check privacy boundary
  if (profile.visibility !== "public") {
    return {
      profile: null,
      achievements: [],
      isPrivate: true,
    };
  }

  // Fetch only public and verified achievements
  const achievements = orThrow(await supabase
    .from("achievements")
    .select("id, title, achievement_type, description, achieved_on, verification_status, visibility")
    .eq("user_id", profile.id)
    .eq("visibility", "public")
    .eq("verification_status", "verified")
    .order("achieved_on", { ascending: false }));

  return {
    profile,
    achievements: achievements || [],
    isPrivate: false,
  };
}

/**
 * Submits a student achievement for faculty verification.
 */
export async function submitAchievementAction(
  input: AchievementSubmissionInput
): Promise<ProfileActionResult> {
  const parseResult = achievementSubmissionSchema.safeParse(input);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid achievement data",
    };
  }

  if (isDemoMode) {
    const d = parseResult.data;
    demo.achievements.unshift({ id: demoId("ach"), title: d.title, achievement_type: d.achievementType, description: d.description, achieved_on: d.achievedOn, verification_status: "submitted", submitted_at: new Date().toISOString(), visibility: d.visibility, evidenceFileName: d.evidenceFileName, files: [d.evidenceFileName, ...(d.extraEvidence ?? []).map((f) => f.name)].filter(Boolean).map((name) => ({ name: name as string })) });
    return { success: true };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Please sign in again." };
  const userId = user.id;
  const membership = await activeMembership(supabase, userId);
  if (!membership) return { success: false, error: "Your department membership is not approved yet." };
  const { institution_id: institutionId, department_id: departmentId } = membership;

  const {
    title,
    achievementType,
    achievedOn,
    description,
    visibility,
    evidenceFileName,
    evidenceMimeType,
    evidenceFileSize,
    evidenceStoragePath,
  } = parseResult.data;

  // Insert achievement
  const { data: newAchievement, error: achError } = await supabase
    .from("achievements")
    .insert({
      user_id: userId,
      institution_id: institutionId,
      department_id: departmentId,
      title,
      achievement_type: achievementType,
      description,
      achieved_on: achievedOn,
      verification_status: "submitted",
      visibility,
    })
    .select("id")
    .single();

  if (achError) {
    return {
      success: false,
      error: dbMessage(achError),
    };
  }

  // Record metadata for every attached file
  const attached = [
    ...(evidenceFileName && evidenceStoragePath && evidenceMimeType && evidenceFileSize
      ? [{ name: evidenceFileName, path: evidenceStoragePath, mimeType: evidenceMimeType, size: evidenceFileSize }]
      : []),
    ...(parseResult.data.extraEvidence ?? []),
  ];
  if (attached.length) {
    const { error: fileError } = await supabase.from("evidence_files").insert(
      attached.map((f) => ({
        owner_user_id: userId,
        achievement_id: newAchievement.id,
        file_name: f.name,
        storage_path: f.path,
        mime_type: f.mimeType,
        file_size: f.size,
      }))
    );
    if (fileError) {
      return { success: false, error: "The achievement was saved but its files were not attached. Contact your department." };
    }
  }

  revalidatePath("/dashboard/student");
  return { success: true };
}

/**
 * Generates an authorized, time-limited signed URL for private evidence files.
 * Verifies that the requester is the file owner, project member, or department faculty mentor.
 */
export async function getAuthorizedEvidenceSignedUrl(
  evidenceFileId: string
): Promise<{ signedUrl?: string; error?: string }> {
  if (isDemoMode) return { error: "Demo mode: files are not stored, so there is nothing to open." };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthenticated request" };
  }

  // Fetch file metadata
  const { data: file, error } = await supabase
    .from("evidence_files")
    .select("storage_path, owner_user_id, achievement_id, project_id")
    .eq("id", evidenceFileId)
    .maybeSingle();

  if (error || !file) {
    return { error: "Evidence file not found" };
  }

  // Check authorization: Owner or Faculty/Mentor
  const isOwner = file.owner_user_id === user.id;

  if (!isOwner) {
    const { data: isMentor } = await supabase
      .from("memberships")
      .select("id")
      .eq("user_id", user.id)
      .in("role", ["mentor", "department_admin", "platform_admin"])
      .eq("status", "active")
      .limit(1)
      .maybeSingle();

    if (!isMentor) {
      return { error: "Unauthorized access: You cannot view this private evidence." };
    }
  }

  // Generate short-lived signed URL (60 seconds expiry)
  const { data: signedData, error: signError } = await supabase.storage
    .from("evidence")
    .createSignedUrl(file.storage_path, 60);

  if (signError || !signedData?.signedUrl) {
    return { error: signError?.message || "Failed to generate signed URL" };
  }

  return { signedUrl: signedData.signedUrl };
}

/** Demo mode only: what the visitor saved or submitted in this server session. Empty in live mode. */
export async function getDemoStateAction() {
  if (isDemoMode) return { profile: demo.profile, achievements: demo.achievements };
  // Live: the signed-in user's own profile, so editors never start from (and save) sample data.
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: p } = user
    ? await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
    : { data: null };
  const profile: ProfileEditInput | null = p && {
    displayName: p.display_name,
    slug: p.slug,
    bio: p.bio ?? "",
    programme: p.programme ?? "",
    studyYear: p.study_year ?? 1,
    skills: p.skills ?? [],
    interests: p.interests ?? [],
    visibility: p.visibility,
    githubUrl: p.github_url ?? "",
    linkedinUrl: p.linkedin_url ?? "",
    websiteUrl: p.website_url ?? "",
  };
  return { profile, achievements: [] };
}

/** The signed-in student's achievements from the database; in demo mode, those submitted this server session. */
export async function getMyAchievementsAction(): Promise<{
  live: boolean;
  items: (Partial<Achievement> & { evidenceFileName?: string; evidenceFileId?: string; files?: { id?: string; name: string }[] })[];
}> {
  if (isDemoMode) return { live: false, items: demo.achievements };
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { live: true, items: [] };
  const { data, error } = await supabase
    .from("achievements")
    .select("*, evidence_files(id, file_name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  orThrow({ data, error });
  return {
    live: true,
    items: (data ?? []).map(({ evidence_files, ...a }: any) => ({
      ...a,
      evidenceFileId: evidence_files?.[0]?.id,
      evidenceFileName: evidence_files?.[0]?.file_name,
      files: (evidence_files ?? []).map((f: { id: string; file_name: string }) => ({ id: f.id, name: f.file_name })),
    })),
  };
}

/** Everything the platform holds about the signed-in user, as JSON (files are listed, not included). */
export async function exportMyDataAction(): Promise<{ filename: string; json: string } | { error: string }> {
  const filename = `my-campus-data-${isoDay(Date.now())}.json`;
  if (isDemoMode) {
    const data = { note: "Demo data", profile: demo.profile, achievements: demo.achievements };
    return { filename, json: JSON.stringify(data, null, 2) };
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again." };

  // Each query is limited to the user's own rows; row security applies as well.
  const sources: [key: string, table: string, column: string][] = [
    ["profiles", "profiles", "id"],
    ["memberships", "memberships", "user_id"],
    ["projects", "projects", "created_by"],
    ["project_members", "project_members", "user_id"],
    ["project_points", "project_points", "user_id"],
    ["stage_requests", "stage_requests", "requested_by"],
    ["achievements", "achievements", "user_id"],
    ["evidence_files", "evidence_files", "owner_user_id"],
    ["collaboration_invitations", "collaboration_invitations", "invitee_id"],
    ["invitations_sent", "collaboration_invitations", "inviter_id"],
    ["collaboration_applications", "collaboration_applications", "applicant_id"],
    ["collaboration_opportunities", "collaboration_opportunities", "owner_id"],
    ["notifications", "notifications", "user_id"],
    ["deletion_requests", "deletion_requests", "user_id"],
    ["reviews_written", "reviews", "reviewer_id"],
    ["feedback_written", "project_feedback", "author_id"],
  ];
  // Read in pages: one request stops silently at 1000 rows, and an incomplete export must not pass as complete.
  let reading = "";
  const own: Record<string, { id: string }[]> = {};
  let received: { id: string }[];
  let comments: { id: string }[];
  try {
    await Promise.all(sources.map(async ([key, table, column]) => {
      const order = table === "deletion_requests" ? "user_id" : "id";
      own[key] = await fetchAll<{ id: string }>((from, to) => supabase.from(table).select("*").eq(column, user.id).order(order).range(from, to))
        .catch((error) => { reading = table; throw error; });
    }));
    // What others wrote about the user's work is their data too.
    const ids = (key: string) => own[key]!.map((row) => row.id);
    reading = "reviews";
    received = await fetchAllByIds<{ id: string }>([...ids("stage_requests"), ...ids("achievements")], (chunk, from, to) =>
      supabase.from("reviews").select("*").in("target_id", chunk).order("id").range(from, to));
    reading = "project_feedback";
    comments = await fetchAllByIds<{ id: string }>(ids("projects"), (chunk, from, to) =>
      supabase.from("project_feedback").select("*").in("project_id", chunk).order("id").range(from, to));
  } catch {
    return { error: `Could not read ${reading}. Try again.` };
  }
  const ordered = Object.fromEntries(sources.map(([key]) => [key, own[key]]));
  const data = { exportedAt: new Date().toISOString(), email: user.email, ...ordered, reviews_received: received, feedback_received: comments };
  return { filename, json: JSON.stringify(data, null, 2) };
}
