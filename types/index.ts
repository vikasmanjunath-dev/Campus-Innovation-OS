export type LifecycleStage =
  | "idea"
  | "prototype"
  | "validation"
  | "pilot"
  | "launched";

export type UserRole =
  | "student"
  | "mentor"
  | "department_admin"
  | "platform_admin";

export type ProfileVisibility = "private" | "institution_only" | "public";

export type MembershipStatus = "pending" | "active" | "rejected";

export type VerificationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "verified"
  | "changes_requested"
  | "rejected";

export interface Institution {
  id: string;
  name: string;
  slug: string;
  is_demo?: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  institution_id: string;
  name: string;
  code: string;
  created_at: string;
}

export interface Profile {
  id: string;
  display_name: string;
  bio: string | null;
  slug: string;
  programme: string | null;
  study_year: number | null;
  skills: string[];
  interests: string[];
  visibility: ProfileVisibility;
  github_url?: string | null;
  linkedin_url?: string | null;
  website_url?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  institution_id: string;
  department_id: string;
  role: UserRole;
  status: MembershipStatus;
  created_at: string;
}

export interface Project {
  /** Joined by the workspace query. */
  departments?: { name: string } | null;
  /** Set on demo records. */
  department_name?: string;
  id: string;
  institution_id: string;
  department_id: string;
  created_by: string;
  mentor_id: string | null;
  title: string;
  problem_statement: string;
  solution_description: string;
  expected_outcome?: string | null;
  technology_stack: string[];
  current_stage: LifecycleStage;
  visibility: ProfileVisibility;
  status: "draft" | "submitted" | "active" | "archived";
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  contribution_summary: string | null;
  membership_role: "lead" | "contributor";
  created_at: string;
}

export interface StageRequest {
  id: string;
  project_id: string;
  requested_by: string;
  from_stage: LifecycleStage;
  to_stage: LifecycleStage;
  status: VerificationStatus;
  progress_description?: string | null;
  student_notes: string;
  reviewer_id: string | null;
  reviewer_feedback: string | null;
  reviewed_at: string | null;
  evidence_files?: EvidenceFile[];
  created_at: string;
}

export interface ProjectStageHistory {
  id: string;
  project_id: string;
  stage_request_id: string;
  from_stage: LifecycleStage;
  to_stage: LifecycleStage;
  approved_by: string;
  evidence_summary: string;
  created_at: string;
}

export interface EvidenceFile {
  id: string;
  owner_user_id: string;
  project_id?: string | null;
  achievement_id?: string | null;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  signed_url?: string | null;
  created_at: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  institution_id: string;
  department_id: string;
  title: string;
  achievement_type: string;
  description: string;
  achieved_on: string;
  verification_status: VerificationStatus;
  visibility: ProfileVisibility;
  reviewer_id?: string | null;
  reviewer_feedback?: string | null;
  reviewed_at?: string | null;
  evidence_files?: EvidenceFile[];
  created_at: string;
}

// ==========================================
// FEATURE ENHANCEMENT TYPES
// ==========================================

export type PointSourceType =
  | "project_created"
  | "stage_transition_approved"
  | "achievement_verified"
  | "contributor_added";

export interface ProjectPoint {
  id: string;
  project_id: string;
  user_id: string;
  points: number;
  reason: string;
  source_type: PointSourceType;
  source_id?: string | null;
  created_at: string;
}

export interface ProjectTipItem {
  id: string;
  stage: LifecycleStage;
  category: "recommended_action" | "improvement_suggestion" | "common_mistake";
  title: string;
  description: string;
}

export type InvitationStatus = "pending" | "accepted" | "declined" | "cancelled";

export interface CollaborationInvitation {
  id: string;
  project_id: string;
  inviter_id: string;
  invitee_id: string;
  contribution_role: string;
  message?: string | null;
  status: InvitationStatus;
  created_at: string;
  updated_at: string;
  project?: {
    title: string;
    current_stage: LifecycleStage;
  };
  invitee?: {
    display_name: string;
    skills: string[];
    programme?: string | null;
    study_year?: number | null;
  };
}

export interface CollaborationOpportunity {
  id: string;
  project_id: string;
  owner_id: string;
  title: string;
  description: string;
  required_skills: string[];
  spots_available: number;
  expected_contribution: string;
  status: "open" | "closed";
  created_at: string;
  updated_at: string;
  project?: {
    id: string;
    title: string;
    current_stage: LifecycleStage;
    department_id?: string;
  };
  owner?: {
    display_name: string;
  };
}

export interface CollaborationApplication {
  opportunity?: { title: string };
  id: string;
  opportunity_id: string;
  applicant_id: string;
  statement: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  applicant?: {
    display_name: string;
    skills: string[];
    study_year?: number | null;
    programme?: string | null;
  };
}

