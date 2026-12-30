"use client";

import * as React from "react";
import { ProjectMember, CollaborationInvitation, Profile } from "@/types";
import {
  inviteCollaboratorAction,
  searchStudentsAction,
  getProjectInvitationsAction,
  cancelInvitationAction,
} from "@/lib/collaboration/actions";
import { getMyUserIdAction, removeMemberAction } from "@/lib/project/team";
import { ConfirmButton } from "@/components/projects/confirm-button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import {
  Users,
  UserPlus,
  Search,
  Clock,
  CheckCircle2,
  Send,
  Award,
  ShieldAlert,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { attempt } from "@/lib/attempt";

interface TeamCollaboratorsProps {
  projectId: string;
  initialMembers: ProjectMember[];
  isOwner?: boolean;
  creatorId?: string;
  className?: string;
}

export function TeamCollaborators({
  projectId,
  initialMembers,
  isOwner = true,
  creatorId,
  className = "",
}: TeamCollaboratorsProps) {
  const router = useRouter();
  const [members, setMembers] = React.useState<ProjectMember[]>(initialMembers);
  const [invitations, setInvitations] = React.useState<CollaborationInvitation[]>([]);
  const [showInviteModal, setShowInviteModal] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [found, setSearchResults] = React.useState<Partial<Profile>[] | null>(null);
  const searchResults = found ?? [];
  const [selectedStudent, setSelectedStudent] = React.useState<Partial<Profile> | null>(null);
  const [roleInput, setRoleInput] = React.useState("");
  const [messageInput, setMessageInput] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ error?: string; success?: string } | null>(null);

  // Closing or reopening the panel cancels the pending auto-close from the last invitation.
  const closeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(closeTimer.current), [showInviteModal]);

  const [me, setMe] = React.useState<string | null>(null);
  React.useEffect(() => {
    getMyUserIdAction().then(setMe).catch(() => {});
  }, []);

  // Load invitations
  React.useEffect(() => {
    async function loadInvites() {
      const data = await getProjectInvitationsAction(projectId);
      setInvitations(data);
    }
    loadInvites();
  }, [projectId]);

  // Handle student search
  React.useEffect(() => {
    async function doSearch() {
      try {
        const results = await searchStudentsAction(searchQuery.trim() ? searchQuery : "");
        // Exclude users already members or already invited
        const taken = new Set([
          ...members.map((m) => m.user_id),
          ...invitations.filter((i) => i.status === "pending").map((i) => i.invitee_id),
        ]);
        setSearchResults(results.filter((s) => s.id && !taken.has(s.id)));
      } catch {
        setFeedback({ error: "Student search is unavailable right now. Try again later." });
      }
    }
    if (!showInviteModal) return;
    // Wait for a pause in typing: each search counts toward the hourly limit.
    const timer = setTimeout(doSearch, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, showInviteModal, members, invitations]);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent?.id || !roleInput.trim()) {
      setFeedback({ error: "Please select a student and specify their contribution role." });
      return;
    }

    const inviteeId = selectedStudent.id;
    setSubmitting(true);
    setFeedback(null);

    const result = await attempt(() => inviteCollaboratorAction({
      projectId,
      inviteeId,
      contributionRole: roleInput.trim(),
      message: messageInput.trim(),
    }));

    if (!result.success) {
      setFeedback({ error: result.error || "Failed to dispatch invitation." });
      setSubmitting(false);
      return;
    }

    // The invitation is sent; a failed refresh must not leave the form stuck or look like a failed send.
    await getProjectInvitationsAction(projectId).then(setInvitations).catch(() => {});

    setFeedback({ success: `Invitation sent to ${selectedStudent.display_name}!` });
    setSelectedStudent(null);
    setRoleInput("");
    setMessageInput("");
    setSubmitting(false);

    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setShowInviteModal(false);
      setFeedback(null);
    }, 1500);
  };

  return (
    <Card className={`border-hairline shadow-xs ${className}`}>
      <CardHeader className="pb-3 border-b border-hairline flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-sm font-bold text-ink flex items-center gap-2">
            <Users className="h-4 w-4 text-link" />
            <span>Team & Collaborators</span>
          </CardTitle>
          <CardDescription className="text-xs text-ink-2 mt-0.5">
            Active builders and specialized contributors powering this project
          </CardDescription>
        </div>

        {/* Only the team can invite; a mentor or administrator looking on is not offered it. */}
        {isOwner && members.some((m) => m.user_id === me) && (
          <Button
            size="sm"
            onClick={() => setShowInviteModal(true)}
            className="h-8 text-xs font-semibold bg-action hover:bg-action-hover text-on-action gap-1.5"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite Collaborator</span>
          </Button>
        )}
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Active Team Members List */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-2">
            Active Members ({members.length})
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-start gap-3 rounded-xl border border-hairline bg-surface p-3 shadow-xs"
              >
                <Avatar
                  name={member.user_name || "Student"}
                  size="sm"
                  className="bg-action/10 text-link text-xs font-bold"
                />
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-xs text-ink truncate">
                      {member.user_name || "Team Member"}
                    </span>
                    <Badge
                      variant={member.membership_role === "lead" ? "default" : "outline"}
                      className="text-xs uppercase font-bold shrink-0"
                    >
                      {member.membership_role}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-2 truncate">
                    {member.contribution_summary || "Core contributor"}
                  </p>
                  {me && member.user_id !== creatorId && (me === creatorId || me === member.user_id) && (
                    <div className="mt-1">
                      <ConfirmButton
                        label={me === member.user_id ? "Leave project" : "Remove"}
                        action={() => removeMemberAction({ projectId, userId: member.user_id })}
                        onDone={() =>
                          me === member.user_id && me !== creatorId
                            ? router.replace("/dashboard/student/projects")
                            : setMembers((all) => all.filter((m) => m.id !== member.id))
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Invitations Section */}
        {invitations.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-hairline">
            <h3 className="text-xs font-bold uppercase tracking-wider text-warning-ink flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>Pending Invitations ({invitations.filter((i) => i.status === "pending").length})</span>
            </h3>
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning-line bg-warning-soft p-2.5 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">
                        {inv.invitee?.display_name || "Invited Student"}
                      </span>
                      <Badge variant="secondary" className="text-xs border-warning-line text-warning-ink">
                        Role: {inv.contribution_role}
                      </Badge>
                    </div>
                    {inv.invitee?.skills && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {inv.invitee.skills.slice(0, 3).map((sk) => (
                          <span
                            key={sk}
                            className="rounded bg-surface/80 px-1.5 py-0.2 text-xs text-ink-2 border border-hairline"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-bold text-warning-ink">
                    Awaiting Response
                  </span>
                  <ConfirmButton
                    label="Cancel invite"
                    action={() => cancelInvitationAction(inv.id)}
                    onDone={() => setInvitations((all) => all.filter((i) => i.id !== inv.id))}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invite Modal / Inline Overlay */}
        {showInviteModal && (
          <div className="rounded-xl border border-action/30 bg-action/10 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-action/30 pb-2">
              <div className="flex items-center gap-1.5 font-bold text-xs text-link">
                <Award className="h-4 w-4 text-link" />
                <span>Search & Invite Student Collaborators</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowInviteModal(false);
                  setSelectedStudent(null);
                }}
                className="h-6 text-xs text-ink"
              >
                Close
              </Button>
            </div>

            {feedback?.error && (
              <div role="alert" className="rounded-lg bg-danger-soft border border-danger-line p-2 text-xs text-danger-ink flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{feedback.error}</span>
              </div>
            )}
            {feedback?.success && (
              <div role="status" className="rounded-lg bg-success-soft border border-success-line p-2 text-xs text-success-ink flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback.success}</span>
              </div>
            )}

            {/* Step 1: Search student */}
            {!selectedStudent ? (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-ink-2" />
                  <Input maxLength={100}
                    aria-label="Search students"
                    placeholder="Search students by skill (e.g. Next.js, LoRa, Python) or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 text-xs bg-surface"
                  />
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {found?.length === 0 && (
                    <p className="py-3 text-center text-xs text-ink-2">No matching students.</p>
                  )}
                  {searchResults.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className="cursor-pointer flex items-center justify-between rounded-lg border border-hairline bg-surface p-2.5 hover:border-action/30 hover:bg-action/10 transition-all text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-ink">{student.display_name}</span>
                        <p className="text-xs text-ink-2">
                          {student.programme} • Year {student.study_year}
                        </p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {student.skills?.map((sk) => (
                            <span
                              key={sk}
                              className="rounded bg-fill-2 px-1.5 py-0.5 text-xs text-ink-2 font-medium"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Button size="sm" variant="secondary" className="h-7 text-xs shrink-0">
                        Select
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Step 2: Configure role & send invite */
              <form onSubmit={handleSendInvite} className="space-y-3">
                <div className="rounded-lg bg-surface border border-hairline p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-ink">{selectedStudent.display_name}</span>
                    <p className="text-xs text-ink-2">{selectedStudent.programme}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedStudent(null)}
                    className="h-6 text-xs text-link"
                  >
                    Change Student
                  </Button>
                </div>

                <div className="space-y-1">
                  <label htmlFor="invite-role" className="text-xs font-bold text-ink">
                    Contribution Role *
                  </label>
                  <Input
                    id="invite-role"
                    maxLength={60}
                    placeholder="e.g., Firmware Engineer / UI Designer / Benchmarking Lead"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    required
                    className="text-xs bg-surface"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="invite-message" className="text-xs font-bold text-ink">
                    Personalized Invitation Message
                  </label>
                  <textarea
                    id="invite-message"
                    maxLength={500}
                    rows={2}
                    placeholder="Explain why their skill is key to advancing the next stage..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="w-full rounded-lg border border-hairline bg-surface p-2 text-xs placeholder:text-ink-2"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedStudent(null)}
                    className="h-8 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-8 text-xs bg-action hover:bg-action-hover text-on-action gap-1.5"
                  >
                    <Send className="h-3 w-3" />
                    <span>{submitting ? "Sending..." : "Dispatch Invitation"}</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
