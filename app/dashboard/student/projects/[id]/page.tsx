"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getProjectWorkspaceDetails } from "@/lib/project/actions";
import { getAuthorizedEvidenceSignedUrl } from "@/lib/profile/actions";
import { getProjectPointsAction } from "@/lib/points/actions";
import { StageProgressTracker } from "@/components/projects/stage-progress-tracker";
import { StageTransitionModal } from "@/components/projects/stage-transition-modal";
import { ProjectHistoryTimeline } from "@/components/projects/project-history-timeline";
import { PointsDisplay } from "@/components/projects/points-display";
import { ProjectTips } from "@/components/projects/project-tips";
import { DraftBanner } from "@/components/projects/draft-banner";
import { EditDetails } from "@/components/projects/edit-details";
import { Milestones } from "@/components/projects/milestones";
import { ArchiveButton } from "@/components/projects/archive-button";
import { ProjectFeedback } from "@/components/projects/project-feedback";
import { deleteDraftAction } from "@/lib/project/lifecycle";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { withdrawStageRequestAction } from "@/lib/project/team";
import { AssignMentor } from "@/components/projects/assign-mentor";
import { TeamCollaborators } from "@/components/projects/team-collaborators";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { StageJourney } from "@/components/ui/stage-journey";
import { InactivityNudge } from "@/components/projects/inactivity-nudge";
import {
  ArrowLeft,
  FolderGit2,
  FileText,
  Clock,
  ShieldCheck,
  Download,
  AlertTriangle,
  Send,
} from "lucide-react";
import {
  Project,
  ProjectMember,
  ProjectStageHistory,
  StageRequest,
  EvidenceFile,
  ProjectPoint,
} from "@/types";
import { useLoad } from "@/lib/hooks";

export default function ProjectWorkspacePage() {
  const router = useRouter();
  const params = useParams();
  const projectId = (params?.id as string) || "mock-project-aeromesh";

  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState<{
    project: Project | null;
    members: ProjectMember[];
    history: ProjectStageHistory[];
    activeRequest: StageRequest | null;
    evidenceFiles: EvidenceFile[];
    lastDecision?: StageRequest | null;
    mentorName?: string | null;
  }>({
    project: null,
    members: [],
    history: [],
    activeRequest: null,
    evidenceFiles: [],
  });

  const [pointsData, setPointsData] = React.useState<{
    total: number;
    points: ProjectPoint[];
  }>({
    total: 0,
    points: [],
  });

  const [showTransitionModal, setShowTransitionModal] = React.useState(false);

  const loadData = React.useCallback(async () => {
    const [details, pts] = await Promise.all([
      getProjectWorkspaceDetails(projectId),
      getProjectPointsAction(projectId),
    ]);
    setData(details);
    setPointsData(pts);
    setLoading(false);
  }, [projectId]);

  useLoad(loadData);

  // The skeleton is for opening a project; a reload after a save keeps the page and its panels in place.
  if (loading || (data.project && data.project.id !== projectId)) {
    return (
      <div className="py-16 text-center text-xs text-ink-2">
        Loading project workspace details...
      </div>
    );
  }

  const { project, members, history, activeRequest, evidenceFiles, lastDecision, mentorName } = data;

  const viewEvidence = async (fileId: string) => {
    const res = await getAuthorizedEvidenceSignedUrl(fileId);
    if (res.signedUrl) window.open(res.signedUrl, "_blank", "noopener");
    else window.alert(res.error || "Could not open the file.");
  };

  if (!project) {
    return (
      <div className="py-16 text-center space-y-3">
        <FolderGit2 className="h-10 w-10 text-ink-2 mx-auto" />
        <h2 className="text-base font-bold text-ink">Project Not Found</h2>
        <ButtonLink href="/dashboard/student/projects" variant="secondary" size="sm" className="text-xs">
            Back to Projects
          </ButtonLink>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back Link & Header Meta */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/student/projects"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-link hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to My Projects</span>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            Visibility: {project.visibility.replace("_", " ")}
          </Badge>
          <span className="text-ink-2">•</span>
          <span className="text-xs text-ink-2 font-medium">
            Assigned Mentor: {mentorName ?? (project.mentor_id ? "Assigned" : "Not assigned")}
          </span>
        </div>
      </div>

      {!project.mentor_id && (
        <AssignMentor projectId={project.id} departmentId={project.department_id} onAssigned={loadData} />
      )}

      {project.status === "draft" && (
        <>
          <DraftBanner projectId={project.id} onSubmitted={loadData} />
          <ConfirmButton
            label="Delete draft"
            confirm="Delete permanently"
            action={() => deleteDraftAction(project.id)}
            onDone={() => router.replace("/dashboard/student/projects")}
          />
        </>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <EditDetails project={project} onSaved={loadData} />
        <ArchiveButton projectId={project.id} archived={project.status === "archived"} onChanged={loadData} />
      </div>

      {/* Project Workspace Header */}
      <div className="rounded-xl bg-surface p-6 shadow-rest md:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <StageBadge stage={project.current_stage} />
              {(project.departments?.name ?? project.department_name) && (
                <span className="text-sm text-ink-2">{project.departments?.name ?? project.department_name}</span>
              )}
            </div>
            <h1 className="font-display text-2xl text-ink md:text-3xl">
              {project.title}
            </h1>
          </div>

          <div>
            {!activeRequest ? (
              <Button
                onClick={() => setShowTransitionModal(true)}
                className="gap-2"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Request Stage Transition</span>
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-warning/20 text-warning-ink border border-warning-line px-3 py-1.5 text-xs font-semibold">
                <Clock className="h-3.5 w-3.5" />
                <span>Review In Progress</span>
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-ink-2 max-w-3xl leading-relaxed">
          {project.problem_statement}
        </p>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 pt-2">
          {project.technology_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-fill-2 px-3 py-1 text-xs font-medium text-ink"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Feature 1: Project Points (Light Gamification) */}
      <PointsDisplay
        totalPoints={pointsData.total}
        pointsHistory={pointsData.points}
      />

      {/* Transition Modal */}
      {showTransitionModal && (
          <StageTransitionModal
            projectId={project.id}
            currentStage={project.current_stage}
            onCancel={() => setShowTransitionModal(false)}
            onSuccess={() => {
              setShowTransitionModal(false);
              loadData();
            }}
          />
      )}

      {/* Visual Stage Progress Stepper */}
      <StageProgressTracker
        currentStage={project.current_stage}
        pendingRequest={
          activeRequest
            ? { toStage: activeRequest.to_stage, status: activeRequest.status }
            : null
        }
      />

      {/* Completion share and the evidence the next stage will ask for */}
      <StageJourney stage={project.current_stage} />

      <InactivityNudge
        projectId={project.id}
        status={project.status}
        updatedAt={project.updated_at}
        activityDates={history.map((h) => h.created_at)}
      />

      {/* Active Pending Request Card */}
      {activeRequest && activeRequest.status === "submitted" && (
        <ConfirmButton
          label="Withdraw request"
          confirm="Withdraw"
          action={() => withdrawStageRequestAction({ projectId: project.id, requestId: activeRequest.id })}
          onDone={loadData}
        />
      )}

      {activeRequest && (
        <Card className="border-warning-line bg-warning-soft shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-warning-ink flex items-center gap-2">
                <Clock className="h-4 w-4 text-warning-ink" />
                <span>Pending Stage Transition Request</span>
              </CardTitle>
              <Badge variant="pending" className="text-xs">
                Under Mentor Review
              </Badge>
            </div>
            <CardDescription className="text-xs text-warning-ink">
              Target stage: {activeRequest.to_stage.toUpperCase()} • Submitted for faculty review
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-ink">
            <p className="font-semibold text-ink">Student Submission Notes:</p>
            <p className="italic bg-surface p-3 rounded-lg border border-warning-line text-ink-2">
              &ldquo;{activeRequest.student_notes}&rdquo;
            </p>

            {activeRequest.reviewer_feedback && (
              <div className="rounded-lg bg-danger-soft border border-danger-line p-3 text-danger-ink space-y-1">
                <div className="flex items-center gap-1 font-semibold text-xs text-danger-ink">
                  <AlertTriangle className="h-3.5 w-3.5 text-danger-ink" />
                  <span>Mentor Feedback (Changes Requested):</span>
                </div>
                <p className="text-xs">{activeRequest.reviewer_feedback}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!activeRequest && lastDecision?.reviewer_feedback && (
        <Card>
          <CardHeader>
            <CardTitle>Latest mentor decision: {lastDecision.status === "verified" ? "approved" : lastDecision.status.replace("_", " ")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{lastDecision.reviewer_feedback}</p>
          </CardContent>
        </Card>
      )}

      {/* Feature 2: Project Tips & Guidance Section */}
      <ProjectTips projectId={project.id} stage={project.current_stage} />

      {/* Grid: Details & Team */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Solution & Expected Outcome */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-ink">
                Solution Architecture & Approach
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-ink leading-relaxed">
              <p>{project.solution_description}</p>

              {project.expected_outcome && (
                <div className="rounded-lg bg-fill p-3.5 border border-hairline space-y-1">
                  <h3 className="text-xs font-bold text-ink">
                    Expected Target Outcome:
                  </h3>
                  <p className="text-ink-2">{project.expected_outcome}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Evidence Attachments */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
                <FileText className="h-4 w-4 text-link" />
                <span>Stage Evidence Attachments</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Verifiable logs, flight tests, and documentation backing stage transitions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {evidenceFiles.length === 0 ? (
                <p className="text-xs text-ink-2 italic">No evidence files uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {evidenceFiles.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-lg border border-hairline p-3 bg-surface text-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-link shrink-0" />
                        <span className="font-semibold text-ink truncate">{f.file_name}</span>
                        <span className="text-xs text-ink-2">
                          ({(f.file_size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-link gap-1" onClick={() => viewEvidence(f.id)}>
                        <Download className="h-3 w-3" />
                        <span>View Evidence</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Immutable Stage History Timeline */}
          <Card>
            <CardContent className="p-6">
              <ProjectHistoryTimeline history={history} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Feature 3: Team & Collaborators */}
        <div className="space-y-6">
          <TeamCollaborators
            projectId={project.id}
            initialMembers={members}
            creatorId={project.created_by}
            isOwner={true}
          />

          <Milestones projectId={project.id} />

          <ProjectFeedback projectId={project.id} />

          {/* Verification Protocol Notice */}
          <div className="rounded-xl border border-hairline bg-fill p-4 text-xs text-ink-2 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-link" />
              <span>Institutional Stage Governance</span>
            </div>
            <p className="text-xs leading-relaxed">
              Every stage transition requires an authorized faculty review decision.
              Approved transitions append tamper-evident history records permanently linked to the project.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
