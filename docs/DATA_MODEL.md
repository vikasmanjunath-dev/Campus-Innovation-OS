# Data model

Generated from a fresh database built with `supabase/production_schema_consolidated.sql` using `scripts/data-model.sql`; do not edit by hand.

## achievements

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| user_id | uuid | no |  |
| institution_id | uuid | no |  |
| department_id | uuid | no |  |
| title | text | no |  |
| achievement_type | text | no |  |
| description | text | no |  |
| achieved_on | date | no |  |
| verification_status | text | no | 'draft'::text |
| visibility | text | no | 'private'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| reviewer_id | uuid | yes |  |
| reviewer_feedback | text | yes |  |
| reviewed_at | timestamp with time zone | yes |  |
| submitted_at | timestamp with time zone | yes |  |
| first_submitted_at | timestamp with time zone | yes |  |

Row security policies:
- Students insert own achievements (INSERT)
- Faculty and HOD view department achievements (SELECT)
- Institution may close public achievements (SELECT)
- Public verified achievements viewable by anyone (SELECT)
- Users view own achievements (SELECT)
- Students update own unverified achievements (UPDATE)

Triggers: trg_audit_created, trg_guard_achievement_review, trg_notify, trg_notify_submitted, trg_rate_limit, trg_stamp_submission

## audit_events

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| actor_user_id | uuid | yes |  |
| action | text | no |  |
| target_type | text | no |  |
| target_id | uuid | yes |  |
| metadata | jsonb | no | '{}'::jsonb |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Audit events readable only by Department and Platform Admins (SELECT)

## collaboration_applications

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| opportunity_id | uuid | no |  |
| applicant_id | uuid | no |  |
| statement | text | no |  |
| status | text | no | 'pending'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Students can apply for opportunities (INSERT)
- Applications viewable by applicant or opportunity owner (SELECT)

Triggers: trg_guard_member_source, trg_notify, trg_rate_limit

## collaboration_invitations

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| inviter_id | uuid | no |  |
| invitee_id | uuid | no |  |
| contribution_role | text | no | 'contributor'::text |
| message | text | yes |  |
| status | text | no | 'pending'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| updated_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Project members can create invitations (INSERT)
- Invitations viewable by inviter, invitee, or project members (SELECT)

Triggers: trg_guard_member_source, trg_notify, trg_rate_limit

## collaboration_opportunities

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| owner_id | uuid | no |  |
| title | text | no |  |
| description | text | no |  |
| required_skills | text[] | no | '{}'::text[] |
| spots_available | integer | no | 1 |
| expected_contribution | text | no |  |
| status | text | no | 'open'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| updated_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Project leads can create opportunities (INSERT)
- Open opportunities viewable by authenticated users (SELECT)
- Opportunity owners can update opportunities (UPDATE)

Triggers: trg_guard_opportunity, trg_rate_limit

## deletion_requests

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Users manage own deletion request (ALL)
- Administrators read deletion requests (SELECT)

Triggers: trg_audit_deletion_request

## departments

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| institution_id | uuid | no |  |
| name | text | no |  |
| code | text | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Departments manageable by platform admin (ALL)
- Departments viewable by authenticated users (SELECT)

Triggers: trg_guard_department_delete

## evidence_files

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| owner_user_id | uuid | no |  |
| project_id | uuid | yes |  |
| achievement_id | uuid | yes |  |
| storage_path | text | no |  |
| file_name | text | no |  |
| mime_type | text | no |  |
| file_size | bigint | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| stage_request_id | uuid | yes |  |

Row security policies:
- Users upload own evidence files (INSERT)
- Evidence files viewable only by owner, project team or mentor (SELECT)

## institutions

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| name | text | no |  |
| slug | text | no |  |
| is_demo | boolean | no | false |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| allowed_email_domains | text[] | yes |  |
| public_profiles_allowed | boolean | no | true |

Row security policies:
- Institutions manageable only by platform admin (ALL)
- Institutions viewable by authenticated users (SELECT)

Triggers: trg_audit_institution

## memberships

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| user_id | uuid | no |  |
| institution_id | uuid | no |  |
| department_id | uuid | no |  |
| role | text | no |  |
| status | text | no | 'pending'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Users can request pending membership (INSERT)
- Department admin views department memberships (SELECT)
- Users view own membership (SELECT)

Triggers: trg_notify

## notifications

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| user_id | uuid | no |  |
| message | text | no |  |
| href | text | no |  |
| read_at | timestamp with time zone | yes |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Users read own notifications (SELECT)
- Users mark own notifications (UPDATE)

## profiles

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no |  |
| display_name | text | no |  |
| slug | text | no |  |
| bio | text | yes |  |
| programme | text | yes |  |
| study_year | integer | yes |  |
| skills | text[] | no | '{}'::text[] |
| interests | text[] | no | '{}'::text[] |
| visibility | text | no | 'private'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| updated_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| github_url | text | yes |  |
| linkedin_url | text | yes |  |
| website_url | text | yes |  |
| avatar_url | text | yes |  |

Row security policies:
- Users can insert their own profile (INSERT)
- Collaborators view each other (SELECT)
- Department admins view department profiles (SELECT)
- Institution may close public profiles (SELECT)
- Institution profiles viewable by institution members (SELECT)
- Mentors view mentee profiles (SELECT)
- Public profiles viewable by anyone (SELECT)
- Reviewers view achievement submitters (SELECT)
- Users can always view their own profile (SELECT)
- Users can update their own profile (UPDATE)

## project_feedback

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| author_id | uuid | no |  |
| body | text | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Advisers write feedback (INSERT)
- Team and advisers read feedback (SELECT)

Triggers: trg_notify_feedback

## project_members

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| user_id | uuid | no |  |
| contribution_summary | text | yes |  |
| membership_role | text | no | 'contributor'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Creator joins own project (INSERT)
- Project members viewable by project viewers (SELECT)

## project_milestones

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| title | text | no |  |
| due_on | date | yes |  |
| done_at | timestamp with time zone | yes |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Team manages milestones (ALL)
- Advisers read milestones (SELECT)

## project_points

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| user_id | uuid | no |  |
| points | integer | no |  |
| reason | text | no |  |
| source_type | text | no |  |
| source_id | uuid | yes |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Project points viewable by project viewers (SELECT)

Triggers: trg_audit_created

## project_stage_history

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| stage_request_id | uuid | yes |  |
| from_stage | text | no |  |
| to_stage | text | no |  |
| approved_by | uuid | no |  |
| evidence_summary | text | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Stage history viewable by authorized project observers (SELECT)

## projects

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| institution_id | uuid | no |  |
| department_id | uuid | no |  |
| created_by | uuid | no |  |
| mentor_id | uuid | yes |  |
| title | text | no |  |
| problem_statement | text | no |  |
| solution_description | text | no |  |
| technology_stack | text[] | no | '{}'::text[] |
| current_stage | text | no | 'idea'::text |
| visibility | text | no | 'private'::text |
| status | text | no | 'draft'::text |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| updated_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| expected_outcome | text | yes |  |

Row security policies:
- Active students can create projects (INSERT)
- Creators view own projects (SELECT)
- Department members view department projects (SELECT)
- Institution may close public projects (SELECT)
- Invitees view invited projects (SELECT)
- Project team and mentor can always view project (SELECT)
- Public projects viewable by anyone (SELECT)
- Project members can update project details (UPDATE)

Triggers: trg_audit_created, trg_guard_project_archive, trg_guard_project_draft, trg_guard_project_insert, trg_guard_project_mentor, trg_guard_project_ownership, trg_guard_project_stage, trg_rate_limit, trg_zz_activate_on_advance

## rate_events

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no |  |
| action | text | no |  |
| created_at | timestamp with time zone | no | now() |

## reviews

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| reviewer_id | uuid | no |  |
| target_type | text | no |  |
| target_id | uuid | no |  |
| decision | text | no |  |
| feedback | text | no |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Reviews viewable by involved reviewer, owner or HOD (SELECT)

## stage_requests

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| project_id | uuid | no |  |
| requested_by | uuid | no |  |
| from_stage | text | no |  |
| to_stage | text | no |  |
| status | text | no | 'submitted'::text |
| student_notes | text | no |  |
| reviewer_id | uuid | yes |  |
| reviewer_feedback | text | yes |  |
| reviewed_at | timestamp with time zone | yes |  |
| created_at | timestamp with time zone | no | timezone('utc'::text, now()) |
| progress_description | text | yes |  |

Row security policies:
- Stage requests viewable by project team, mentor and HOD (SELECT)

Triggers: trg_guard_archived_request, trg_notify, trg_rate_limit

## stage_requirements

| Column | Type | Null | Default |
|---|---|---|---|
| department_id | uuid | no |  |
| stage | text | no |  |
| requirement | text | no |  |
| updated_at | timestamp with time zone | no | timezone('utc'::text, now()) |

Row security policies:
- Department admins manage requirements (ALL)
- Signed-in users read requirements (SELECT)

## waitlist_signups

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | gen_random_uuid() |
| email | text | no |  |
| role | text | no |  |
| college | text | yes |  |
| created_at | timestamp with time zone | no | now() |

Row security policies:
- anyone can join the waitlist (INSERT)

Triggers: trg_limit_waitlist

## Functions

| Function | Runs as |
|---|---|
| `activate_on_advance()` | caller |
| `anonymise_user(p_user_id uuid)` | definer |
| `can_read_review(p_type text, p_target uuid)` | definer |
| `audit_created()` | definer |
| `audit_deletion_request()` | definer |
| `audit_institution_update()` | definer |
| `can_advise_project(p_user uuid, p_project uuid)` | definer |
| `cancel_invitation(p_invitation_id uuid)` | definer |
| `check_signup_domain()` | definer |
| `decide_achievement(p_achievement_id uuid, p_decision text, p_feedback text)` | definer |
| `decide_membership(p_membership_id uuid, p_decision text)` | definer |
| `decide_stage_transition(p_request_id uuid, p_decision text, p_feedback text)` | definer |
| `delete_draft_project(p_project_id uuid)` | definer |
| `enforce_rate_limit()` | definer |
| `guard_achievement_review()` | caller |
| `guard_archived_request()` | definer |
| `guard_department_delete()` | definer |
| `guard_member_source()` | definer |
| `guard_opportunity_identity()` | caller |
| `guard_project_archive()` | definer |
| `guard_project_draft()` | caller |
| `guard_project_insert()` | caller |
| `guard_project_mentor()` | definer |
| `guard_project_ownership()` | caller |
| `guard_project_stage_modification()` | caller |
| `handle_new_user()` | definer |
| `has_pending_invitation(p_user uuid, p_project uuid)` | definer |
| `institution_allows_public(p_institution uuid)` | definer |
| `is_active_in_institution(p_user uuid, p_institution uuid)` | definer |
| `is_assigned_mentor(p_user_id uuid, p_project_id uuid)` | definer |
| `is_department_admin(p_user_id uuid, p_dept_id uuid)` | definer |
| `is_evidence_referenced(p_path text)` | definer |
| `is_invitable(p_inviter uuid, p_invitee uuid)` | definer |
| `is_platform_admin(p_user_id uuid)` | definer |
| `is_project_member(p_user_id uuid, p_project_id uuid)` | definer |
| `is_valid_stage_progression(from_stage text, to_stage text)` | caller |
| `limit_waitlist()` | definer |
| `list_department_mentors(p_department_id uuid)` | definer |
| `list_memberships()` | definer |
| `list_signup_departments()` | definer |
| `notify_achievement_submitted()` | definer |
| `notify_event()` | definer |
| `notify_feedback()` | definer |
| `person_allows_public(p_user uuid)` | definer |
| `project_institution(p_project uuid)` | definer |
| `reassign_mentor(p_project_id uuid, p_mentor_id uuid)` | definer |
| `remove_member(p_project_id uuid, p_user_id uuid)` | definer |
| `respond_application(p_application_id uuid, p_decision text)` | definer |
| `respond_invitation(p_invitation_id uuid, p_decision text)` | definer |
| `search_students(p_query text)` | definer |
| `set_member_role(p_membership_id uuid, p_role text)` | definer |
| `shares_collaboration(p_a uuid, p_b uuid)` | definer |
| `shares_institution(p_viewer uuid, p_subject uuid)` | definer |
| `stamp_achievement_submission()` | caller |
| `submit_stage_request(p_project_id uuid, p_from text, p_to text, p_progress text, p_notes text, p_file_name text, p_storage_path text, p_mime text, p_size bigint)` | definer |
| `withdraw_achievement(p_achievement_id uuid)` | definer |
| `withdraw_stage_request(p_request_id uuid)` | definer |
