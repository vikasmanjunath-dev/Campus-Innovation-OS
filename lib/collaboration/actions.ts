"use server";

import { dbMessage } from "@/lib/db-error";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { orThrow } from "@/lib/supabase/or-throw";
import { idSchema } from "@/lib/validation/id";
import { isDemoMode } from "@/lib/site";
import { demo, demoId, demoProject } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";
import {
  inviteCollaboratorSchema,
  respondInvitationSchema,
  publishOpportunitySchema,
  applyOpportunitySchema,
  respondApplicationSchema,
  type InviteCollaboratorInput,
  type RespondInvitationInput,
  type PublishOpportunityInput,
  type ApplyOpportunityInput,
  type RespondApplicationInput,
} from "@/lib/validation/collaboration";
import {
  CollaborationInvitation,
  CollaborationOpportunity,
  CollaborationApplication,
  Profile,
} from "@/types";
import { revalidatePath } from "next/cache";

export interface CollabActionResult {
  success: boolean;
  error?: string;
  invitationId?: string;
  opportunityId?: string;
  applicationId?: string;
}

// Mock student pool for searching collaborators in local demo mode
const mockStudents: Partial<Profile>[] = [
  {
    id: "stu-101",
    display_name: "Sneha Patel",
    slug: "sneha-patel",
    programme: "B.Tech Computer Science & Engineering",
    study_year: 3,
    skills: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    visibility: "public",
  },
  {
    id: "stu-102",
    display_name: "Vikram Rathi",
    slug: "vikram-rathi",
    programme: "B.Tech Electronics & Communication",
    study_year: 4,
    skills: ["Embedded C++", "ESP32", "PCB Design", "LoRaWAN"],
    visibility: "public",
  },
  {
    id: "stu-103",
    display_name: "Ananya Iyer",
    slug: "ananya-iyer",
    programme: "B.Tech Data Science & AI",
    study_year: 2,
    skills: ["Python", "TensorFlow Lite", "FastAPI", "Data Analysis"],
    visibility: "public",
  },
  {
    id: "stu-104",
    display_name: "Karan Mehta",
    slug: "karan-mehta",
    programme: "B.Tech Mechanical Engineering",
    study_year: 3,
    skills: ["CAD/SolidWorks", "Rapid Prototyping", "Drone Aerodynamics", "3D Printing"],
    visibility: "public",
  },
];

// Mock in-memory stores for fallback
const mockInvitationsStore: CollaborationInvitation[] = [
  {
    id: "inv-1",
    project_id: "mock-project-aeromesh",
    inviter_id: "mock-student-id",
    invitee_id: "stu-101",
    contribution_role: "Frontend Telemetry Dashboard Lead",
    message: "Hey Sneha! We need your Next.js expertise to build our live drone telemetry web dashboard.",
    status: "pending",
    created_at: "2026-02-13T10:00:00Z",
    updated_at: "2026-02-13T10:00:00Z",
    invitee: {
      display_name: "Sneha Patel",
      skills: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      programme: "B.Tech Computer Science & Engineering",
      study_year: 3,
    },
    project: {
      title: "AeroMesh: Decentralized Drone Telemetry Network",
      current_stage: "prototype",
    },
  },
];

const mockOpportunitiesStore: CollaborationOpportunity[] = [
  {
    id: "opp-1",
    project_id: "mock-project-aeromesh",
    owner_id: "mock-student-id",
    title: "RF Antenna & Ground Station Telemetry Engineer",
    description:
      "AeroMesh is seeking an electronics or communication student to design high-gain 868 MHz ground station Yagi antennas and calibrate line-of-sight signal propagation in field flights.",
    required_skills: ["RF Engineering", "Antenna Design", "LoRaWAN", "Hardware Testing"],
    spots_available: 1,
    expected_contribution: "6-8 hours/week during weekend field flight validations.",
    status: "open",
    created_at: "2026-02-11T12:00:00Z",
    updated_at: "2026-02-11T12:00:00Z",
    project: {
      id: "mock-project-aeromesh",
      title: "AeroMesh: Decentralized Drone Telemetry Network",
      current_stage: "prototype",
      department_id: "b0000000-0000-0000-0000-000000000001",
    },
    owner: {
      display_name: "Aarav Sharma",
    },
  },
  {
    id: "opp-2",
    project_id: "mock-project-biosync",
    owner_id: "mock-student-id",
    title: "DSP & Microcontroller Firmware Developer",
    description:
      "BioSync is building an optical NIR muscle sensor to replace invasive EMG needles. We need an embedded engineer to filter noise and process photodiode ADC signals on an ARM Cortex M4.",
    required_skills: ["Embedded C", "Digital Signal Processing", "ADC Calibration", "ARM Cortex"],
    spots_available: 2,
    expected_contribution: "4-6 hours/week developing firmware filters and serial protocol drivers.",
    status: "open",
    created_at: "2026-02-12T14:30:00Z",
    updated_at: "2026-02-12T14:30:00Z",
    project: {
      id: "mock-project-biosync",
      title: "BioSync: Optical Muscle Activation Sensor",
      current_stage: "idea",
      department_id: "b0000000-0000-0000-0000-000000000001",
    },
    owner: {
      display_name: "Aarav Sharma",
    },
  },
];

const mockApplicationsStore: CollaborationApplication[] = [
  {
    id: "app-1",
    opportunity_id: "opp-1",
    applicant_id: "stu-102",
    statement:
      "I have completed a course on RF systems and worked with LoRa transceivers in our college satellite club. I would love to test 868 MHz antennas for AeroMesh.",
    status: "pending",
    created_at: "2026-02-12T16:00:00Z",
    applicant: {
      display_name: "Vikram Rathi",
      skills: ["Embedded C++", "ESP32", "PCB Design", "LoRaWAN"],
      study_year: 4,
      programme: "B.Tech Electronics & Communication",
    },
  },
];

function addDemoMember(projectId: string, userId: string, name: string | undefined, summary: string) {
  if (demo.members.some((m) => m.project_id === projectId && m.user_id === userId)) return;
  demo.members.push({ id: demoId("m"), project_id: projectId, user_id: userId, user_name: name, membership_role: "contributor", contribution_summary: summary, created_at: now() });
}

/** Signed-in Supabase client, or null when there is no session. Never used in demo mode. */
async function session() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { supabase, userId: user.id } : null;
}

const SIGN_IN = { success: false, error: "Please sign in again." };
const firstError = (r: { error: { issues: { message: string }[] } }, fallback: string) => ({
  success: false,
  error: r.error.issues[0]?.message || fallback,
});
const now = () => new Date().toISOString();

/** Searches students by name, programme or skill. */
export async function searchStudentsAction(searchQuery: string): Promise<Partial<Profile>[]> {
  const query = (typeof searchQuery === "string" ? searchQuery : "").slice(0, 100).trim().toLowerCase();
  if (!isDemoMode) {
    const data = orThrow(await createClient().rpc("search_students", { p_query: query }));
    return (data ?? []) as Partial<Profile>[];
  }
  return mockStudents.filter(
    (s) =>
      !query ||
      s.display_name?.toLowerCase().includes(query) ||
      s.programme?.toLowerCase().includes(query) ||
      s.skills?.some((sk) => sk.toLowerCase().includes(query))
  );
}

/** A project member invites a student to collaborate. */
export async function inviteCollaboratorAction(input: InviteCollaboratorInput): Promise<CollabActionResult> {
  const parsed = inviteCollaboratorSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed, "Invalid invitation payload");
  const { projectId, inviteeId, contributionRole, message } = parsed.data;

  if (isDemoMode) {
    if (mockInvitationsStore.some((i) => i.project_id === projectId && i.invitee_id === inviteeId && i.status === "pending")) {
      return { success: false, error: "This student already has a pending invitation." };
    }
    const student = mockStudents.find((s) => s.id === inviteeId);
    const id = demoId("inv");
    mockInvitationsStore.push({
      id,
      project_id: projectId,
      inviter_id: "mock-student-id",
      invitee_id: inviteeId,
      contribution_role: contributionRole,
      message: message || null,
      status: "pending",
      created_at: now(),
      updated_at: now(),
      invitee: {
        display_name: student?.display_name || "Invited Student",
        skills: student?.skills || [],
        programme: student?.programme || null,
        study_year: student?.study_year || null,
      },
      project: {
        title: demoProject(projectId)?.title ?? "Innovation Project",
        current_stage: demoProject(projectId)?.current_stage ?? "idea",
      },
    });
    revalidatePath(`/dashboard/student/projects/${projectId}`);
    return { success: true, invitationId: id };
  }

  const auth = await session();
  if (!auth) return SIGN_IN;
  const { data, error } = await auth.supabase
    .from("collaboration_invitations")
    .insert({
      project_id: projectId,
      inviter_id: auth.userId,
      invitee_id: inviteeId,
      contribution_role: contributionRole,
      message: message || null,
      status: "pending",
    })
    .select("id")
    .single();
  if (error) {
    return {
      success: false,
      error: error.code === "P0001" ? error.message : error.code === "23505" ? "This student already has a pending invitation." : "Could not send the invitation.",
    };
  }
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  return { success: true, invitationId: data.id };
}

/** The invited student accepts or declines; accepting adds them to the team. */
export async function respondToInvitationAction(input: RespondInvitationInput): Promise<CollabActionResult> {
  const parsed = respondInvitationSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed, "Invalid decision response");
  const { invitationId, decision } = parsed.data;

  if (isDemoMode) {
    const target = mockInvitationsStore.find((i) => i.id === invitationId);
    if (!target) return { success: false, error: "Invitation not found" };
    if (target.status !== "pending") return { success: false, error: "This invitation has already been answered or cancelled." };
    target.status = decision;
    target.updated_at = now();
    if (decision === "accepted") addDemoMember(target.project_id, target.invitee_id, target.invitee?.display_name, target.contribution_role);
    revalidatePath("/dashboard/student");
    return { success: true };
  }

  const { data: projectId, error } = await createClient().rpc("respond_invitation", {
    p_invitation_id: invitationId,
    p_decision: decision,
  });
  if (error) return { success: false, error: dbMessage(error) };
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  revalidatePath("/dashboard/student");
  return { success: true };
}

/** Invitations of one project. */
export async function getProjectInvitationsAction(projectId: string): Promise<CollaborationInvitation[]> {
  if (isDemoMode) return mockInvitationsStore.filter((i) => i.project_id === projectId && i.status === "pending");
  const data = orThrow(await createClient()
    .from("collaboration_invitations")
    .select("*, invitee:invitee_id(display_name, skills, programme, study_year)")
    .eq("project_id", projectId)
    .eq("status", "pending"));
  return (data ?? []) as CollaborationInvitation[];
}

/** Pending invitations sent to the current student. */
export async function getMyPendingInvitationsAction(): Promise<CollaborationInvitation[]> {
  if (isDemoMode) return mockInvitationsStore.filter((i) => i.status === "pending");
  const auth = await session();
  if (!auth) return [];
  const data = orThrow(await auth.supabase
    .from("collaboration_invitations")
    .select("*, project:project_id(title, current_stage)")
    .eq("invitee_id", auth.userId)
    .eq("status", "pending"));
  return (data ?? []) as CollaborationInvitation[];
}

/** A project member publishes an opportunity to the Hub. */
export async function publishOpportunityAction(input: PublishOpportunityInput): Promise<CollabActionResult> {
  const parsed = publishOpportunitySchema.safeParse(input);
  if (!parsed.success) return firstError(parsed, "Invalid opportunity data");
  const { projectId, title, description, requiredSkills, spotsAvailable, expectedContribution } = parsed.data;
  const row = {
    project_id: projectId,
    title,
    description,
    required_skills: requiredSkills,
    spots_available: spotsAvailable,
    expected_contribution: expectedContribution,
    status: "open" as const,
  };

  if (isDemoMode) {
    const id = demoId("opp");
    mockOpportunitiesStore.unshift({
      ...row,
      id,
      owner_id: "mock-student-id",
      created_at: now(),
      updated_at: now(),
      project: {
        id: projectId,
        title: demoProject(projectId)?.title ?? "Innovation Project",
        current_stage: demoProject(projectId)?.current_stage ?? "idea",
      },
      owner: { display_name: "Aarav Sharma" },
    });
    revalidatePath("/dashboard/student/collaborate");
    return { success: true, opportunityId: id };
  }

  const auth = await session();
  if (!auth) return SIGN_IN;
  const { data, error } = await auth.supabase
    .from("collaboration_opportunities")
    .insert({ ...row, owner_id: auth.userId })
    .select("id")
    .single();
  if (error) return { success: false, error: error.code === "P0001" ? error.message : "Could not publish. You must be on the project team." };
  revalidatePath("/dashboard/student/collaborate");
  return { success: true, opportunityId: data.id };
}

/** Open opportunities with optional filters. */
export async function getOpportunitiesAction(filters?: {
  skills?: string[];
  stage?: string;
  query?: string;
}): Promise<CollaborationOpportunity[]> {
  let result: CollaborationOpportunity[] = mockOpportunitiesStore;
  if (!isDemoMode) {
    const supabase = createClient();
    result = await fetchAll<CollaborationOpportunity>(async (from, to) => {
      const page = await (supabase
      .from("collaboration_opportunities")
      .select("*, project:project_id(id, title, current_stage, department_id), owner:owner_id(display_name)")
      .eq("status", "open")
      .order("created_at", { ascending: false }).order("id")
        .range(from, to) as any);
      orThrow(page); // same message as every other failed read
      return page;
    });
  }
  result = result.filter((opp) => opp.status === "open");

  if (filters?.stage && filters.stage !== "all") {
    result = result.filter((opp) => opp.project?.current_stage === filters.stage);
  }
  if (filters?.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (opp) =>
        opp.title.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.project?.title.toLowerCase().includes(q) ||
        opp.required_skills.some((s) => s.toLowerCase().includes(q))
    );
  }
  if (filters?.skills?.length) {
    result = result.filter((opp) => filters.skills!.some((s) => opp.required_skills.includes(s)));
  }
  return result;
}

/** A student applies to an open opportunity. */
export async function applyForOpportunityAction(input: ApplyOpportunityInput): Promise<CollabActionResult> {
  const parsed = applyOpportunitySchema.safeParse(input);
  if (!parsed.success) return firstError(parsed, "Invalid application statement");
  const { opportunityId, statement } = parsed.data;

  if (isDemoMode) {
    const opportunity = mockOpportunitiesStore.find((o) => o.id === opportunityId);
    if (opportunity?.status !== "open") return { success: false, error: "You cannot apply to this opportunity." };
    if (mockApplicationsStore.some((a) => a.opportunity_id === opportunityId && a.applicant_id === "mock-student-id")) {
      return { success: false, error: "You have already applied." };
    }
    const id = demoId("app");
    mockApplicationsStore.push({
      id,
      opportunity_id: opportunityId,
      applicant_id: "mock-student-id",
      statement,
      status: "pending",
      created_at: now(),
      applicant: {
        display_name: "Aarav Sharma",
        skills: ["IoT Systems", "Embedded C++"],
        study_year: 3,
        programme: "B.Tech Computer Science & Engineering",
      },
    });
    revalidatePath("/dashboard/student/collaborate");
    return { success: true, applicationId: id };
  }

  const auth = await session();
  if (!auth) return SIGN_IN;
  const { data, error } = await auth.supabase
    .from("collaboration_applications")
    .insert({ opportunity_id: opportunityId, applicant_id: auth.userId, statement, status: "pending" })
    .select("id")
    .single();
  if (error) {
    return {
      success: false,
      error: error.code === "P0001" ? error.message : error.code === "23505" ? "You have already applied." : "You cannot apply to this opportunity.",
    };
  }
  revalidatePath("/dashboard/student/collaborate");
  return { success: true, applicationId: data.id };
}

/** Pending applications to the current student's own opportunities. */
export async function getApplicationsToReviewAction(): Promise<CollaborationApplication[]> {
  if (isDemoMode) {
    return mockApplicationsStore
      .filter((a) => a.status === "pending" && a.applicant_id !== "mock-student-id")
      .map((a) => ({ ...a, opportunity: mockOpportunitiesStore.find((o) => o.id === a.opportunity_id) }));
  }
  const auth = await session();
  if (!auth) return [];
  const data = orThrow(await auth.supabase
    .from("collaboration_applications")
    .select(
      "*, applicant:applicant_id(display_name, skills, study_year, programme), opportunity:opportunity_id!inner(title, owner_id)"
    )
    .eq("status", "pending")
    .eq("opportunity.owner_id", auth.userId)
    .order("created_at"));
  return (data ?? []) as unknown as CollaborationApplication[];
}

/** Opportunity IDs the current student has already applied to. */
export async function getMyAppliedIdsAction(): Promise<string[]> {
  if (isDemoMode) {
    return mockApplicationsStore.filter((a) => a.applicant_id === "mock-student-id").map((a) => a.opportunity_id);
  }
  const auth = await session();
  if (!auth) return [];
  const data = orThrow(await auth.supabase
    .from("collaboration_applications")
    .select("opportunity_id")
    .eq("applicant_id", auth.userId));
  return (data ?? []).map((a: { opportunity_id: string }) => a.opportunity_id);
}

/** The opportunity owner accepts or rejects; accepting adds the member and fills a spot. */
export async function respondToApplicationAction(input: RespondApplicationInput): Promise<CollabActionResult> {
  const parsed = respondApplicationSchema.safeParse(input);
  if (!parsed.success) return firstError(parsed, "Invalid application decision");
  const { applicationId, decision } = parsed.data;

  if (isDemoMode) {
    const target = mockApplicationsStore.find((a) => a.id === applicationId);
    if (!target) return { success: false, error: "Application not found" };
    if (target.status !== "pending") return { success: false, error: "This application has already been decided." };
    target.status = decision;
    const opp = mockOpportunitiesStore.find((o) => o.id === target.opportunity_id);
    if (opp && decision === "accepted") {
      addDemoMember(opp.project_id, target.applicant_id, target.applicant?.display_name, `Hub: ${opp.title}`);
      const accepted = mockApplicationsStore.filter((a) => a.opportunity_id === opp.id && a.status === "accepted").length;
      if (accepted >= opp.spots_available) opp.status = "closed";
    }
    revalidatePath("/dashboard/student/collaborate");
    return { success: true };
  }

  const { data: projectId, error } = await createClient().rpc("respond_application", {
    p_application_id: applicationId,
    p_decision: decision,
  });
  if (error) return { success: false, error: dbMessage(error) };
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  revalidatePath("/dashboard/student/collaborate");
  return { success: true };
}

/** The inviter cancels a pending invitation. */
export async function cancelInvitationAction(invitationId: string): Promise<CollabActionResult> {
  if (!idSchema().safeParse(invitationId).success) return { success: false, error: "Invalid ID" };
  if (isDemoMode) {
    const target = mockInvitationsStore.find((i) => i.id === invitationId && i.status === "pending");
    if (!target) return { success: false, error: "Invitation not found" };
    target.status = "cancelled";
    return { success: true };
  }
  const { error } = await createClient().rpc("cancel_invitation", { p_invitation_id: invitationId });
  return error ? { success: false, error: dbMessage(error) } : { success: true };
}

/** Open opportunities the current student published. */
export async function getMyOpportunitiesAction(): Promise<CollaborationOpportunity[]> {
  if (isDemoMode) return mockOpportunitiesStore.filter((o) => o.owner_id === "mock-student-id" && o.status === "open");
  const auth = await session();
  if (!auth) return [];
  const data = orThrow(await auth.supabase.from("collaboration_opportunities").select("*").eq("owner_id", auth.userId).eq("status", "open"));
  return (data ?? []) as CollaborationOpportunity[];
}

/** The owner stops accepting applications. Row security limits this to the owner. */
export async function closeOpportunityAction(opportunityId: string): Promise<CollabActionResult> {
  if (!idSchema().safeParse(opportunityId).success) return { success: false, error: "Invalid ID" };
  if (isDemoMode) {
    const target = mockOpportunitiesStore.find((o) => o.id === opportunityId && o.status === "open");
    if (!target) return { success: false, error: "Opportunity not found" };
    target.status = "closed";
  } else {
    const { data, error } = await createClient()
      .from("collaboration_opportunities")
      .update({ status: "closed" })
      .eq("id", opportunityId)
      .select("id");
    if (error || !data?.length) return { success: false, error: "Only the owner can close this opportunity." };
  }
  revalidatePath("/dashboard/student/collaborate");
  return { success: true };
}
