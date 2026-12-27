"use server";

import { dbMessage } from "@/lib/db-error";
import { orThrow } from "@/lib/supabase/or-throw";
import { fetchAllByIds } from "@/lib/supabase/fetch-all";
import { activeMembership } from "@/lib/auth/membership";
import { idSchema } from "@/lib/validation/id";
import { demo, demoId, demoMentorName, demoProject, isPending, DEMO_MENTORS, DEMO_USER } from "@/lib/demo/store";
import { POINT_VALUES } from "@/lib/validation/points";
import { createClient } from "@/lib/supabase/server";
import {
  projectCreationSchema,
  stageTransitionRequestSchema,
  isValidStageProgression,
  type ProjectCreationInput,
  type StageTransitionRequestInput,
} from "@/lib/validation/project";
import { Project, ProjectMember, StageRequest, ProjectStageHistory, EvidenceFile } from "@/types";
import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/site";

export interface ProjectActionResult {
  success: boolean;
  error?: string;
  projectId?: string;
  requestId?: string;
}

/**
 * Creates a new student innovation project and registers creator as project lead.
 */
export async function createProjectAction(
  input: ProjectCreationInput
): Promise<ProjectActionResult> {
  const parseResult = projectCreationSchema.safeParse(input);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid project submission data",
    };
  }

  if (isDemoMode) {
    const d = parseResult.data;
    const id = demoId("demo-project");
    const now = new Date().toISOString();
    demo.projects.unshift({
      id,
      institution_id: d.institutionId,
      department_id: d.departmentId,
      created_by: DEMO_USER,
      mentor_id: d.mentorId || null,
      title: d.title,
      problem_statement: d.problemStatement,
      solution_description: d.solutionDescription,
      expected_outcome: d.expectedOutcome || null,
      technology_stack: d.technologyStack,
      current_stage: "idea",
      visibility: d.visibility,
      status: d.status,
      created_at: now,
      updated_at: now,
    });
    demo.members.push({ id: demoId("m"), project_id: id, user_id: DEMO_USER, user_name: "Aarav Sharma", membership_role: "lead", contribution_summary: "Project initiator & technical lead", created_at: now });
    demo.points[id] = [{ id: demoId("pt"), project_id: id, user_id: DEMO_USER, points: POINT_VALUES.project_created, reason: `Project Initiated: ${d.title}`, source_type: "project_created", source_id: id, created_at: now }];
    return { success: true, projectId: id };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Please sign in again." };
  const userId = user.id;
  // The department comes from the signed-in user's membership, never from the form.
  const membership = await activeMembership(supabase, userId);
  if (!membership) return { success: false, error: "Your department membership is not approved yet." };

  const {
    title,
    problemStatement,
    solutionDescription,
    expectedOutcome,
    technologyStack,
    visibility,
    status,
    mentorId,
  } = parseResult.data;
  const { department_id: departmentId, institution_id: institutionId } = membership;

  // Insert Project record (initial approved stage is strictly 'idea')
  const { data: newProject, error: projError } = await supabase
    .from("projects")
    .insert({
      institution_id: institutionId,
      department_id: departmentId,
      created_by: userId,
      mentor_id: mentorId && mentorId.length > 0 ? mentorId : null,
      title,
      problem_statement: problemStatement,
      solution_description: solutionDescription,
      expected_outcome: expectedOutcome || null,
      technology_stack: technologyStack,
      current_stage: "idea",
      visibility,
      status,
    })
    .select("id")
    .single();

  if (projError || !newProject) {
    return {
      success: false,
      error: projError ? dbMessage(projError) : "Failed to create project record",
    };
  }

  // Register creator as project team lead
  const { error: leadError } = await supabase.from("project_members").insert({
    project_id: newProject.id,
    user_id: userId,
    membership_role: "lead",
    contribution_summary: "Project initiator & technical lead",
  });
  // The project exists at this point, so failing here would invite a duplicate on retry.
  if (leadError) console.error("project lead not recorded:", leadError.message);

  revalidatePath("/dashboard/student/projects");
  revalidatePath("/dashboard/student");

  return {
    success: true,
    projectId: newProject.id,
  };
}

/**
 * Submits an evidence-backed stage transition request.
 * Strictly checks sequential stage order and attaches verifiable evidence.
 */
export async function requestStageTransitionAction(
  input: StageTransitionRequestInput
): Promise<ProjectActionResult> {
  const parseResult = stageTransitionRequestSchema.safeParse(input);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid stage transition request",
    };
  }

  const {
    projectId,
    fromStage,
    toStage,
    progressDescription,
    studentNotes,
    evidenceFileName,
    evidenceMimeType,
    evidenceFileSize,
    evidenceStoragePath,
  } = parseResult.data;

  // Validate sequential progression
  if (!isValidStageProgression(fromStage, toStage)) {
    return {
      success: false,
      error: `Invalid stage progression: Projects must progress sequentially. Cannot jump from ${fromStage} to ${toStage}.`,
    };
  }

  if (isDemoMode) {
    const project = demoProject(projectId);
    if (!project) return { success: false, error: "Project not found." };
    if (project.status === "archived") return { success: false, error: "Restore the project before requesting a stage." };
    if (project.status === "draft") return { success: false, error: "Submit the project before requesting a stage." };
    if (project.current_stage !== fromStage) return { success: false, error: "Stage mismatch: refresh the page." };
    if (demo.requests.some((r) => r.project_id === projectId && isPending(r))) {
      return { success: false, error: "A stage transition request is already pending review for this project." };
    }
    const id = demoId("req");
    const now = new Date().toISOString();
    demo.requests.unshift({
      id,
      project_id: projectId,
      requested_by: DEMO_USER,
      from_stage: fromStage,
      to_stage: toStage,
      status: "submitted",
      progress_description: progressDescription,
      student_notes: studentNotes || progressDescription,
      reviewer_id: null,
      reviewer_feedback: null,
      reviewed_at: null,
      created_at: now,
      project_title: project.title,
      department_name: "Computer Science & Engineering",
      student_name: "Aarav Sharma",
      team_size: demo.members.filter((m) => m.project_id === projectId).length,
      project_current_stage: fromStage,
      evidence_files: [{ id: demoId("ev"), owner_user_id: DEMO_USER, project_id: projectId, file_name: evidenceFileName, mime_type: evidenceMimeType, file_size: evidenceFileSize, storage_path: evidenceStoragePath, created_at: now }],
    });
    return { success: true, requestId: id };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Sign in to request a stage change." };
  }

  // Membership, current stage, pending requests and the uploaded file are all checked atomically in the database
  const { data: requestId, error: reqError } = await supabase.rpc("submit_stage_request", {
    p_project_id: projectId,
    p_from: fromStage,
    p_to: toStage,
    p_progress: progressDescription,
    p_notes: studentNotes || "",
    p_file_name: evidenceFileName,
    p_storage_path: evidenceStoragePath,
    p_mime: evidenceMimeType,
    p_size: evidenceFileSize,
  });

  if (reqError || !requestId) {
    return { success: false, error: reqError ? dbMessage(reqError) : "Failed to submit stage request." };
  }

  revalidatePath(`/dashboard/student/projects/${projectId}`);
  revalidatePath("/dashboard/student/projects");
  revalidatePath("/dashboard/mentor/queue");

  return {
    success: true,
    requestId,
  };
}

/**
 * Retrieves comprehensive project details including team, stage history, and requests.
 */
export async function getProjectWorkspaceDetails(projectId: string): Promise<{
  project: Project | null;
  members: ProjectMember[];
  history: ProjectStageHistory[];
  activeRequest: StageRequest | null;
  evidenceFiles: EvidenceFile[];
  lastDecision?: StageRequest | null;
  mentorName?: string | null;
}> {
  if (isDemoMode) {
    const project = demoProject(projectId);
    const requests = demo.requests.filter((r) => r.project_id === projectId);
    const decided = requests.filter((r) => !isPending(r)).sort((a, b) => (b.reviewed_at ?? "").localeCompare(a.reviewed_at ?? ""));
    return {
      project: project && { ...project },
      members: demo.members.filter((m) => m.project_id === projectId),
      history: demo.history.filter((h) => h.project_id === projectId),
      activeRequest: requests.find(isPending) ?? null,
      evidenceFiles: requests.flatMap((r) => r.evidence_files),
      lastDecision: decided[0] ?? null,
      mentorName: demoMentorName(project?.mentor_id ?? null),
    };
  }

  const supabase = createClient();

  const project = orThrow(await supabase
    .from("projects")
    .select("*, departments(name)")
    .eq("id", projectId)
    .maybeSingle());

  if (!project) {
    return {
      project: null,
      members: [],
      history: [],
      activeRequest: null,
      evidenceFiles: [],
    };
  }

  // Fetch team members
  const members = orThrow(await supabase
    .from("project_members")
    .select("*, profiles:user_id(display_name)")
    .eq("project_id", projectId));

  // Fetch stage history
  const history = orThrow(await supabase
    .from("project_stage_history")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true }));

  // Fetch active pending request
  const activeRequest = orThrow(await supabase
    .from("stage_requests")
    .select("*")
    .eq("project_id", projectId)
    .in("status", ["submitted", "under_review"])
    .maybeSingle());

  // Most recent mentor decision, so the student can read the feedback
  const decided = orThrow(await supabase
    .from("stage_requests")
    .select("*")
    .eq("project_id", projectId)
    .in("status", ["verified", "changes_requested", "rejected"])
    .order("reviewed_at", { ascending: false })
    .limit(1));

  // Fetch evidence files
  const evidenceFiles = orThrow(await supabase
    .from("evidence_files")
    .select("*")
    .eq("project_id", projectId));

  return {
    project,
    members: members || [],
    history: history || [],
    activeRequest: activeRequest || null,
    lastDecision: decided?.[0] ?? null,
    evidenceFiles: evidenceFiles || [],
  };
}

/** Active mentors of a department, for the project form. */
export async function getDepartmentMentorsAction(departmentId: string): Promise<{ id: string; display_name: string }[]> {
  if (isDemoMode) return DEMO_MENTORS;
  return orThrow(await createClient().rpc("list_department_mentors", { p_department_id: departmentId })) || [];
}

/** Projects the student created or joined through an invitation or application. */
async function myProjectsFilter(supabase: ReturnType<typeof createClient>, userId: string) {
  const data = orThrow(await supabase.from("project_members").select("project_id").eq("user_id", userId));
  const ids = (data ?? []).map((m: { project_id: string }) => m.project_id);
  return ids.length ? `created_by.eq.${userId},id.in.(${ids.join(",")})` : `created_by.eq.${userId}`;
}

/** The signed-in student's projects, with the numbers the list page shows. */
export async function getMyProjectsAction(): Promise<
  (Project & { mentor_name: string | null; team_size?: number; points?: number; pending_review?: boolean; approvals?: number })[]
> {
  if (isDemoMode) {
    return demo.projects
      .filter((p) => demo.members.some((m) => m.project_id === p.id && m.user_id === DEMO_USER))
      .map((p) => ({
        ...p,
        mentor_name: demoMentorName(p.mentor_id),
        team_size: demo.members.filter((m) => m.project_id === p.id).length,
        points: (demo.points[p.id] ?? []).reduce((n, x) => n + x.points, 0),
        pending_review: demo.requests.some((r) => r.project_id === p.id && isPending(r)),
        approvals: demo.history.filter((h) => h.project_id === p.id).length,
      }));
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .or(await myProjectsFilter(supabase, user.id))
    .order("created_at", { ascending: false });
  orThrow({ data, error });
  if (!data) return [];
  const departments = Array.from(new Set(data.map((p) => p.department_id)));
  const ids = data.map((p) => p.id as string);
  // The counts on each card and in the page totals; one paged query per table, not per project.
  const perProject = (table: string, columns: string) =>
    fetchAllByIds<{ project_id: string; status?: string; points?: number }>(ids, (chunk, from, to) =>
      supabase.from(table).select(columns).in("project_id", chunk).order("id").range(from, to) as any
    );
  const [mentorLists, members, requests, history, points] = await Promise.all([
    Promise.all(departments.map(getDepartmentMentorsAction)),
    perProject("project_members", "project_id"),
    perProject("stage_requests", "project_id, status"),
    perProject("project_stage_history", "project_id"),
    perProject("project_points", "project_id, points"),
  ]);
  const mentors = mentorLists.flat();
  return data.map((p) => ({
    ...p,
    mentor_name: mentors.find((m) => m.id === p.mentor_id)?.display_name ?? null,
    team_size: members.filter((m) => m.project_id === p.id).length || 1,
    pending_review: requests.some((r) => r.project_id === p.id && isPending(r as { status: string })),
    approvals: history.filter((h) => h.project_id === p.id).length,
    points: points.filter((x) => x.project_id === p.id).reduce((n, x) => n + (x.points ?? 0), 0),
  }));
}

/** Sets the first mentor of a project. A database trigger rejects ineligible mentors and later changes. */
export async function assignMentorAction(input: { projectId: string; mentorId: string }): Promise<{ success: boolean; error?: string }> {
  if (!input || typeof input !== "object") return { success: false, error: "Choose a mentor." };
  const ok = idSchema().safeParse(input.projectId).success && idSchema().safeParse(input.mentorId).success;
  if (!ok) return { success: false, error: "Choose a mentor." };
  const { projectId, mentorId } = input;

  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId);
    if (!project || project.mentor_id) return { success: false, error: "This project already has a mentor." };
    project.mentor_id = mentorId;
  } else {
    const { data, error } = await createClient()
      .from("projects")
      .update({ mentor_id: mentorId })
      .eq("id", projectId)
      .is("mentor_id", null)
      .select("id");
    if (error) return { success: false, error: dbMessage(error) };
    if (!data?.length) return { success: false, error: "This project already has a mentor." };
  }
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  return { success: true };
}

/** The department whose mentors the project form should list. */
export async function getMyDepartmentIdAction(): Promise<string | null> {
  if (isDemoMode) return "b0000000-0000-0000-0000-000000000001";
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? ((await activeMembership(supabase, user.id))?.department_id ?? null) : null;
}
