"use client";

import { DeletionRequest } from "@/components/profiles/deletion-request";
import { ExportData } from "@/components/profiles/export-data";
import { isDemoMode } from "@/lib/site";
import * as React from "react";
import Link from "next/link";
import { getDemoStateAction } from "@/lib/profile/actions";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ProfileEditor } from "@/components/profiles/profile-editor";
import { ProfileEditInput } from "@/lib/validation/profile";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Settings,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";

const EMPTY_PROFILE: ProfileEditInput = {
  displayName: "", slug: "", bio: "", programme: "", studyYear: 1, skills: [], interests: [],
  visibility: "private", githubUrl: "", linkedinUrl: "", websiteUrl: "",
};

export default function StudentSettingsPage() {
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

  // The editor mounts only once saved values are in: early typing cannot be merged or lost, and a
  // failed load shows a retry instead of a blank form that could overwrite the saved profile.
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">("loading");
  const load = React.useCallback(() => {
    getDemoStateAction().then(
      (s) => {
        if (s.profile) setProfile(s.profile);
        setStatus("ready");
      },
      () => setStatus("failed"),
    );
  }, []);
  React.useEffect(() => load(), [load]);

  return (
    <div className="space-y-8">
      {/* Settings Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/student"
              aria-label="Back"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-ink tracking-tight flex items-center gap-2">
              <Settings className="h-6 w-6 text-link" />
              <span>Settings & Visibility</span>
            </h1>
            <Badge className="bg-fill-2 text-ink border-hairline">
              Account Governance
            </Badge>
          </div>
          <p className="text-xs text-ink-2 mt-1">
            Manage your builder profile, public portfolio URL, institutional visibility, and external links.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* No handle until the profile has loaded. */}
          {profile.slug && (
            <ButtonLink href={`/u/${profile.slug}`} target="_blank" variant="secondary" size="sm" className="gap-1.5">
                <span>View Public Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </ButtonLink>
          )}
        </div>
      </div>

      {/* Profile Editor Component */}
      {status === "ready" ? (
        <ProfileEditor initialProfile={profile} />
      ) : status === "failed" ? (
        <div role="alert" className="rounded-xl border border-hairline p-5 space-y-3">
          <p className="text-sm text-ink">Your profile could not be loaded, so nothing can be edited yet.</p>
          <Button variant="secondary" size="sm" onClick={() => { setStatus("loading"); load(); }}>Try again</Button>
        </div>
      ) : (
        <div aria-busy="true" aria-label="Loading your profile"><SkeletonCard lines={6} /></div>
      )}

      {/* Below the profile: held back until it has its height, so nothing jumps. */}
      {status !== "loading" && (
        <>
          <p><Link href="/privacy" className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4">Privacy notice (draft)</Link>{" · "}<Link href="/terms" className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4">Terms of use (draft)</Link></p>
          <ExportData />

          <DeletionRequest />
        </>
      )}
    </div>
  );
}
