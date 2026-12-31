"use client";

import * as React from "react";
import { attempt } from "@/lib/attempt";
import { CollaborationOpportunity, CollaborationInvitation, CollaborationApplication } from "@/types";
import {
  getOpportunitiesAction,
  getMyPendingInvitationsAction,
  respondToInvitationAction,
  getApplicationsToReviewAction,
  getMyAppliedIdsAction,
  respondToApplicationAction,
  getMyOpportunitiesAction,
  closeOpportunityAction,
} from "@/lib/collaboration/actions";
import { getMyProjectsAction } from "@/lib/project/actions";
import { useShowMore } from "@/components/ui/show-more";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { ApplicationsInbox } from "@/components/collaboration/applications-inbox";
import { OpportunityCard } from "@/components/collaboration/opportunity-card";
import { PublishOpportunityModal } from "@/components/collaboration/publish-opportunity-modal";
import { ApplyOpportunityModal } from "@/components/collaboration/apply-opportunity-modal";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StageBadge } from "@/components/ui/stage-badge";
import {
  Users2,
  PlusCircle,
  Search,
  CheckCircle2,
  XCircle,
  Inbox,
} from "lucide-react";
import { useFlash, useLoad } from "@/lib/hooks";

export default function CollaborationHubPage() {
  const [opportunities, setOpportunities] = React.useState<CollaborationOpportunity[]>([]);
  const [invitations, setInvitations] = React.useState<CollaborationInvitation[]>([]);
  const [published, setPublished] = React.useState<CollaborationOpportunity[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [applications, setApplications] = React.useState<CollaborationApplication[]>([]);
  const [projects, setProjects] = React.useState<{ id: string; title: string }[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStage, setSelectedStage] = React.useState<string>("all");
  const [selectedSkill, setSelectedSkill] = React.useState<string>("all");

  // Modals
  const [showPublishModal, setShowPublishModal] = React.useState(false);
  const [activeApplyingOpportunity, setActiveApplyingOpportunity] =
    React.useState<CollaborationOpportunity | null>(null);
  const [appliedIds, setAppliedIds] = React.useState<string[]>([]);
  const [feedback, setFeedback] = useFlash(3000);

  const loadData = React.useCallback(async () => {
    const [opps, invs, apps, applied, mine, openings] = await Promise.all([
      getOpportunitiesAction(),
      getMyPendingInvitationsAction(),
      getApplicationsToReviewAction(),
      getMyAppliedIdsAction(),
      getMyProjectsAction(),
      getMyOpportunitiesAction(),
    ]);
    setApplications(apps);
    setAppliedIds(applied);
    setProjects(mine);
    setPublished(openings);
    setOpportunities(opps);
    setInvitations(invs);
    setLoading(false);
  }, []);

  useLoad(loadData);

  // Extract all unique skills across opportunities for filter pills
  const allSkills = React.useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => o.required_skills.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [opportunities]);

  // Handle invitation response
  const [responding, setResponding] = React.useState<string | null>(null);
  const handleRespondInvitation = async (
    invitationId: string,
    decision: "accepted" | "declined"
  ) => {
    // One answer per invitation: a second click would be refused and hide the first result.
    setResponding(invitationId);
    const result = await attempt(() => respondToInvitationAction({ invitationId, decision }));
    if (!result.success) setResponding(null);
    if (!result.success) {
      setFeedback(result.error || "Could not record your response.", { sticky: true });
      return;
    }
    setFeedback(
      decision === "accepted"
        ? "Invitation accepted! You have joined the project team."
        : "Invitation declined."
    );
    loadData();
  };

  const handleApplication = async (applicationId: string, decision: "accepted" | "rejected") => {
    const result = await attempt(() => respondToApplicationAction({ applicationId, decision }));
    setFeedback(
      result.success
        ? decision === "accepted" ? "Applicant added to your team." : "Application rejected."
        : result.error || "Could not record the decision."
    );
    if (result.success) await loadData();
  };

  // Filtered opportunities
  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesStage = selectedStage === "all" || opp.project?.current_stage === selectedStage;
    const matchesSkill =
      selectedSkill === "all" || opp.required_skills.includes(selectedSkill);
    const matchesSearch =
      !searchQuery ||
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.project?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.required_skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStage && matchesSkill && matchesSearch;
  });

  const { visible, more } = useShowMore(filteredOpportunities, 12);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight">
              Open Collaboration Hub
            </h1>
            <Badge className="bg-action/10 text-link border-action/30 font-bold text-xs">
              Cross-Department
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Discover ongoing innovation projects seeking specialized builders, or publish opportunities for your own team.
          </p>
        </div>

        <Button
          onClick={() => setShowPublishModal(true)}
                    disabled={loading}
          className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs h-9 gap-1.5 shadow-xs"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Publish Opportunity</span>
        </Button>
      </div>

      {feedback && (
        <div className="rounded-xl bg-success-soft border border-success-line p-3 text-xs text-success-ink flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Modals */}
      {showPublishModal && (
        <div className="mb-6">
          <PublishOpportunityModal
            projectOptions={projects}
            onCancel={() => setShowPublishModal(false)}
            onSuccess={() => {
              setShowPublishModal(false);
              loadData();
            }}
          />
        </div>
      )}

      {activeApplyingOpportunity && (
        <div className="mb-6">
          <ApplyOpportunityModal
            opportunity={activeApplyingOpportunity}
            onCancel={() => setActiveApplyingOpportunity(null)}
            onSuccess={() => {
              setAppliedIds((prev) => [...prev, activeApplyingOpportunity.id]);
              setActiveApplyingOpportunity(null);
              setFeedback("Application submitted! The project lead has been notified.");
            }}
          />
        </div>
      )}

      {!loading && published.length > 0 && (
        <section aria-labelledby="mine-open" className="rounded-xl border border-hairline bg-surface p-4">
          <h2 id="mine-open" className="text-sm font-semibold text-ink">Your open opportunities</h2>
          <ul className="mt-2 divide-y divide-hairline">
            {published.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm text-ink">
                <span className="min-w-0">{o.title}</span>
                <ConfirmButton label="Close" confirm="Close it" action={() => closeOpportunityAction(o.id)} onDone={loadData} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {!loading && <ApplicationsInbox applications={applications} onDecide={handleApplication} />}

      {/* Pending Invitations Received */}
      {!loading && invitations.length > 0 && (
        <Card className="border-warning-line bg-warning-soft shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-warning-ink flex items-center gap-1.5">
                <Inbox className="h-4 w-4 text-warning-ink" />
                <span>Pending Team Invitations ({invitations.length})</span>
              </CardTitle>
              <Badge variant="secondary" className="border-warning-line text-warning-ink text-xs">
                Requires Decision
              </Badge>
            </div>
            <CardDescription className="text-xs text-warning-ink">
              Project leads have directly invited you to join their innovation teams.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-warning-line bg-surface p-3 text-xs shadow-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">
                      {inv.project?.title || "Innovation Project"}
                    </span>
                    {inv.project?.current_stage && (
                      <StageBadge stage={inv.project.current_stage} />
                    )}
                  </div>
                  <p className="text-xs text-ink-2">
                    <span className="font-semibold text-link">Role:</span> {inv.contribution_role}
                  </p>
                  {inv.message && (
                    <p className="text-xs italic text-ink-2">&ldquo;{inv.message}&rdquo;</p>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={responding === inv.id}
                    onClick={() => handleRespondInvitation(inv.id, "declined")}
                    className="h-8 text-xs text-ink-2 hover:text-danger-ink gap-1"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Decline</span>
                  </Button>
                  <Button
                    size="sm"
                    disabled={responding === inv.id}
                    onClick={() => handleRespondInvitation(inv.id, "accepted")}
                    className="h-8 text-xs bg-success hover:bg-success text-black gap-1 font-semibold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Accept & Join</span>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Filter & Search Bar: shown with the results, so late panels above cannot push it down. */}
      <div className={loading ? "hidden" : "space-y-3"}>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Stage pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {["all", "idea", "prototype", "validation", "pilot", "launched"].map((stage) => (
              <button
                key={stage}
                onClick={() => setSelectedStage(stage)}
                aria-pressed={selectedStage === stage}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                  selectedStage === stage
                    ? "bg-action text-on-action shadow-xs"
                    : "bg-surface border border-hairline text-ink-2 hover:bg-fill-2"
                }`}
              >
                {stage}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
            <input maxLength={100}
              type="text"
              aria-label="Search by skill, project, or role"
              placeholder="Search by skill, project, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-hairline bg-surface pl-8 pr-3 py-1.5 text-xs shadow-xs placeholder:text-ink-2"
            />
          </div>
        </div>

        {/* Skill Filter Pills */}
        {allSkills.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 text-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-2 shrink-0">
              Filter Skill:
            </span>
            <button
              onClick={() => setSelectedSkill("all")}
              aria-pressed={selectedSkill === "all"}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-all ${
                selectedSkill === "all"
                  ? "bg-inverse text-on-inverse"
                  : "bg-fill-2 text-ink-2 hover:bg-fill-3"
              }`}
            >
              All Skills
            </button>
            {allSkills.map((sk) => (
              <button
                key={sk}
                onClick={() => setSelectedSkill(selectedSkill === sk ? "all" : sk)}
                aria-pressed={selectedSkill === sk}
                className={`rounded-md px-2 py-1 text-xs font-medium transition-all shrink-0 ${
                  selectedSkill === sk
                    ? "bg-action text-on-action"
                    : "bg-fill-2 text-ink-2 hover:bg-fill-3"
                }`}
              >
                {sk}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Opportunities Grid */}
      {loading ? (
        <div key="loading" className="py-12 text-center text-xs text-ink-2">
          Loading collaboration opportunities...
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="py-16 text-center space-y-3 rounded-xl border border-dashed border-hairline bg-fill">
          <Users2 className="h-10 w-10 text-ink-2 mx-auto" />
          <h3 className="text-sm font-bold text-ink">
            No Collaboration Opportunities Found
          </h3>
          <p className="text-xs text-ink-2 max-w-sm mx-auto">
            Try adjusting your search query, stage, or skill filters. Or publish a new opportunity for your own project!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              onApply={(o) => setActiveApplyingOpportunity(o)}
              hasApplied={appliedIds.includes(opp.id)}
            />
          ))}
        </div>
      )}
      {!loading && more}
    </div>
  );
}
