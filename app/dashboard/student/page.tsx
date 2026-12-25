"use client";

import { MyProjectCards } from "@/components/projects/my-project-cards";
import { isDemoMode } from "@/lib/site";
import * as React from "react";
import { useThrowAsync } from "@/components/department/use-load";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { Avatar } from "@/components/ui/avatar";
import { ProfileEditor } from "@/components/profiles/profile-editor";
import { NextStepsCard } from "@/components/profiles/next-steps-card";
import { DueMilestones } from "@/components/projects/due-milestones";
import { getDemoStateAction, getMyAchievementsAction } from "@/lib/profile/actions";
import { AchievementModal } from "@/components/profiles/achievement-modal";
import { AchievementCard } from "@/components/profiles/achievement-card";
import { ProfileEditInput } from "@/lib/validation/profile";
import {
  Lock,
  Globe,
  ExternalLink,
  PlusCircle,
  FileCheck2,
  AlertCircle,
  ArrowRight,
  Edit3,
  Award,
  Github,
  Linkedin,
  FolderGit2,
} from "lucide-react";

const EMPTY_PROFILE: ProfileEditInput = {
  displayName: "", slug: "", bio: "", programme: "", studyYear: 1, skills: [], interests: [],
  visibility: "private", githubUrl: "", linkedinUrl: "", websiteUrl: "",
};

export default function StudentDashboardPage() {
  const [activeTab, setActiveTab] = React.useState<"overview" | "edit_profile">("overview");
  const [showAchievementModal, setShowAchievementModal] = React.useState(false);

  // Student profile state
  const [profile, setProfile] = React.useState<ProfileEditInput>(isDemoMode ? {
    displayName: "Aarav Sharma",
    slug: "aarav-sharma",
    bio: "Building autonomous drone telemetry and distributed sensor meshes. Passionate about IoT and edge AI systems.",
    programme: "B.Tech Computer Science & Engineering",
    studyYear: 3,
    skills: ["IoT Systems", "Embedded C++", "LoRaWAN", "Distributed Systems", "Next.js"],
    interests: ["Robotics", "Edge Computing", "Mesh Networking"],
    visibility: "private",
    githubUrl: "https://github.com/aaravsharma",
    linkedinUrl: "https://linkedin.com/in/aaravsharma",
    websiteUrl: "https://aarav.dev",
  } : EMPTY_PROFILE);

  const achievements = [
    {
      id: "ach-1",
      title: "Smart India Hackathon Finalist",
      achievement_type: "hackathon" as const,
      description: "National round finalist in IoT & Hardware track for low-power mesh sensor deployment.",
      achieved_on: "2025-10-15",
      verification_status: "verified" as const,
      visibility: "public" as const,
      evidenceFileName: "sih_finalist_certificate.pdf",
    },
    {
      id: "ach-2",
      title: "IEEE Paper Presentation",
      achievement_type: "research_paper" as const,
      description: "Sensor mesh node resilience evaluation paper submitted to IEEE Student Conference.",
      achieved_on: "2026-02-10",
      verification_status: "under_review" as const,
      visibility: "institution_only" as const,
      evidenceFileName: "ieee_paper_acceptance.pdf",
    },
  ];

  const [mine, setMine] = React.useState<Awaited<ReturnType<typeof getMyAchievementsAction>>>({ live: false, items: [] });
  const fail = useThrowAsync();
  const load = React.useCallback(() => {
    getMyAchievementsAction().then(setMine, fail);
    getDemoStateAction().then((s) => {
      if (s.profile) setProfile(s.profile);
    }, fail);
  }, [fail]);
  // Reloads when the tab changes, so edits made on another tab show.
  React.useEffect(load, [load, activeTab]);
  const all = isDemoMode ? [...mine.items, ...achievements] : mine.items;

  const verifiedCount = all.filter((a) => a.verification_status === "verified").length;
  const links = [
    { href: profile.githubUrl, label: "GitHub", Icon: Github },
    { href: profile.linkedinUrl, label: "LinkedIn", Icon: Linkedin },
    { href: profile.websiteUrl, label: "Portfolio", Icon: Globe },
  ].filter((l) => l.href);

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">
      <section aria-labelledby="student-name" className="rounded-xl bg-surface p-6 shadow-rest md:p-8">
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="flex items-start gap-4">
            <Avatar name={profile.displayName} size="lg" />
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 id="student-name" className="font-display text-2xl text-ink">
                  {profile.displayName}
                </h1>
                <Badge variant="verified">{verifiedCount} verified</Badge>
              </div>
              <p className="text-sm text-ink-2">
                {profile.programme} · Year {profile.studyYear}
              </p>
              <p className="line-clamp-2 max-w-xl text-sm text-ink-2">{profile.bio}</p>
              <ul className="flex flex-wrap items-center gap-x-1 pt-1">
                {links.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm text-link hover:underline"
                    >
                      <Icon aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                      {label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-fill px-3 py-1.5 text-sm text-ink-2">
              {profile.visibility === "public" ? (
                <Globe aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Lock aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span className="capitalize">{profile.visibility.replace("_", " ")} profile</span>
            </span>
            <Button
              variant="secondary"
              onClick={() => setActiveTab(activeTab === "overview" ? "edit_profile" : "overview")}
              className="gap-2"
            >
              <Edit3 aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              {activeTab === "overview" ? "Edit profile" : "Back to overview"}
            </Button>
            {/* No handle until the profile has loaded. */}
            {profile.slug && (
              <ButtonLink href={`/u/${profile.slug}`} target="_blank" className="gap-2">
                Public page
                <ExternalLink aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      {activeTab === "edit_profile" ? (
        <ProfileEditor initialProfile={profile} />
      ) : (
        <div className="space-y-8">
          {/* Section: Achievements Modal Dialog */}
          {showAchievementModal && (
              <AchievementModal
                onCancel={() => setShowAchievementModal(false)}
                onSuccess={() => {
                setShowAchievementModal(false);
                load();
              }}
              />
          )}

          {/* Grid Layout: Projects and Achievements */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left: Projects Pipeline */}
            <div className="xl:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-ink tracking-tight flex items-center gap-2">
                    <FolderGit2 className="h-4.5 w-4.5 text-link" />
                    <span>Idea-to-Impact Projects</span>
                  </h2>
                  <p className="text-xs text-ink-2">
                    Evidence-backed lifecycle progression
                  </p>
                </div>
                <ButtonLink href="/dashboard/student/projects" size="sm" variant="secondary" className="gap-1.5 font-semibold text-xs border-hairline hover:bg-fill rounded-xl">
                    <PlusCircle className="h-3.5 w-3.5 text-link" />
                    <span>New Project</span>
                  </ButtonLink>
              </div>

              {/* Project Card */}
              {isDemoMode ? (
              <Link href="/dashboard/student/projects/mock-project-aeromesh" className="block group">
                <Card className="border border-hairline bg-surface hover:border-action/30 hover:shadow-rest transition-all duration-200 rounded-xl overflow-hidden">
                  <CardHeader className="pb-3 border-b border-hairline bg-fill">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StageBadge stage="prototype" />
                        <span className="text-xs text-ink-2">•</span>
                        <span className="text-xs text-ink-2 font-medium">
                          Mentor: Dr. Radhika Nair
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs font-medium text-ink-2 bg-surface">
                        Team (3 members)
                      </Badge>
                    </div>
                    <CardTitle className="mt-2 text-base font-bold text-ink group-hover:text-link transition-colors">
                      AeroMesh: Decentralized Drone Telemetry Network
                    </CardTitle>
                    <CardDescription className="text-xs text-ink-2 line-clamp-2">
                      Long-range mesh communication protocol for low-power aerial sensor payloads.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-fill-2 px-2 py-0.5 text-xs font-medium text-ink-2 border border-hairline"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Stage Progress Bar */}
                    <div className="rounded-xl bg-fill p-3.5 border border-hairline space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-ink">Stage 2: Prototype Verified</span>
                        <span className="text-link font-bold">Next: Validation</span>
                      </div>
                      <div className="w-full bg-fill-3 h-2 rounded-full overflow-hidden">
                        <div className="h-full w-2/5 rounded-full bg-action transition-all duration-500" />
                      </div>
                      <div className="flex items-center justify-between text-xs text-ink-2 pt-0.5">
                        <span className="flex items-center gap-1.5 text-success-ink font-semibold">
                          <FileCheck2 className="h-3.5 w-3.5" />
                          Evidence Approved
                        </span>
                        <span className="text-link font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1 text-xs">
                          Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              ) : (
                <MyProjectCards />
              )}
            </div>

            {/* Right: Verified Achievements */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-link" />
                    <span>Achievements & Evidence</span>
                  </h3>
                  <p className="text-xs text-ink-2">
                    Faculty-reviewed credentials
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowAchievementModal(true)}
                  className="h-8 text-xs gap-1 rounded-xl border-hairline hover:bg-fill"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-link" />
                  <span>Add evidence</span>
                </Button>
              </div>

              <div className="space-y-3">
                {all.map((ach) => (
                  <AchievementCard
                    key={ach.id}
                    achievement={ach}
                    evidenceFileName={ach.evidenceFileName}
                    files={"files" in ach ? (ach.files as { id?: string; name: string }[] | undefined) : undefined}
                evidenceFileId={"evidenceFileId" in ach ? (ach.evidenceFileId as string | undefined) : undefined}
                  />
                ))}
              </div>

              {/* Privacy Notice */}
              <div className="rounded-xl border border-hairline bg-fill p-3.5 text-xs text-ink-2 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-ink">
                  <AlertCircle className="h-3.5 w-3.5 text-link" />
                  <span>Institutional Verification Standard</span>
                </div>
                <p className="text-xs text-ink-2 leading-relaxed font-normal">
                  Only achievements with approved faculty reviews appear on your public profile link.
                  Unreviewed claims remain private to your department.
                </p>
              </div>
            </div>
          </div>
          {/* Last, so cards that appear after loading never push the content above them. */}
          <NextStepsCard key={all.length} onEditProfile={() => setActiveTab("edit_profile")} />
          <DueMilestones />
        </div>
      )}
    </div>
  );
}
