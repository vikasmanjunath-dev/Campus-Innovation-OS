import { publicProjectsAction } from "@/lib/project/explore";
import { getPublicProfile } from "@/lib/profile/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StageBadge } from "@/components/ui/stage-badge";
import { Avatar } from "@/components/ui/avatar";
import {
  ShieldCheck,
  Award,
  FolderGit2,
  Lock,
  ArrowLeft,
  Github,
  Linkedin,
  Globe,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PublicProfilePage({ params }: Props) {
  const { slug } = await params;
  const { profile, achievements, isPrivate } = await getPublicProfile(slug);
  const projects = isPrivate ? [] : await publicProjectsAction(slug);

  // If profile is set to private or institution-only
  if (isPrivate) {
    return (
      <div className="min-h-screen bg-fill flex flex-col justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-fill-2 text-ink-2 border border-hairline">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-bold text-ink">
            This Student Profile is Private
          </h1>
          <p className="text-xs text-ink-2 leading-relaxed">
            Campus Innovation OS adheres to a private-by-default architecture.
            The owner of handle <span className="font-mono font-semibold">@{slug}</span> has chosen not to share their portfolio publicly.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex min-h-[24px] items-center gap-1.5 text-xs font-semibold text-link hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Campus Innovation OS</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If profile slug not found
  if (!profile) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-fill py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top bar navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex min-h-[24px] items-center gap-1.5 text-xs font-semibold text-link hover:text-link"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Campus Innovation OS</span>
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-ink-2 bg-surface border border-hairline px-3 py-1 rounded-full shadow-xs">
            <ShieldCheck className="h-4 w-4 text-success-ink" />
            <span>Institutional Verified Profile</span>
          </div>
        </div>

        {/* Public Header Card */}
        <Card className="border-hairline shadow-xs overflow-hidden bg-surface">
          <div className="h-28 bg-gradient-build" />
          <div className="px-6 pb-6 pt-0 relative">
            <div className="-mt-12 mb-4 flex items-end justify-between">
              <Avatar
                name={profile.display_name || "Student"}
                size="lg"
                className="h-24 w-24 text-2xl border-4 border-surface shadow-rest bg-action/10 text-link"
              />
              <Badge variant="verified" className="text-xs">
                Verified Student Builder
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-ink">
                  {profile.display_name}
                </h1>
                <span className="font-mono text-xs text-ink-2">
                  @{profile.slug}
                </span>
              </div>
              <p className="text-xs text-ink-2 font-medium">
                {profile.programme || "Academic Builder"} • Year {profile.study_year || "3"}
              </p>
              {profile.bio && (
                <p className="text-sm text-ink max-w-2xl leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-fill-2 px-3 py-1 text-xs font-semibold text-ink border border-hairline"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {/* External Links */}
            <div className="mt-4 flex flex-wrap gap-4 pt-3 border-t border-hairline text-xs text-ink-2">
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[24px] items-center gap-1.5 hover:text-ink font-medium"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[24px] items-center gap-1.5 hover:text-ink font-medium"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
              )}
              {profile.website_url && (
                <a
                  href={profile.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[24px] items-center gap-1.5 hover:text-ink font-medium"
                >
                  <Globe className="h-4 w-4" />
                  <span>Portfolio</span>
                </a>
              )}
            </div>
          </div>
        </Card>

        {projects.length > 0 && (
          <section aria-labelledby="public-projects" className="space-y-3">
            <h2 id="public-projects" className="text-base font-bold text-ink">Public projects</h2>
            {projects.map((p) => (
              <div key={p.id} className="space-y-1.5 rounded-xl border border-hairline bg-surface p-4">
                <StageBadge stage={p.current_stage} />
                <h3 className="text-sm font-bold text-ink">{p.title}</h3>
                <p className="line-clamp-3 text-xs text-ink-2">{p.problem_statement}</p>
              </div>
            ))}
          </section>
        )}

        {/* Public Verified Achievements */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Award className="h-4 w-4 text-link" />
                  <span>Faculty Certified Achievements</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Credentials reviewed and verified by department faculty mentors
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                {achievements.length} Verified
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {achievements.length === 0 ? (
              <p className="text-xs text-ink-2 italic py-4 text-center">
                No public verified achievements shared yet.
              </p>
            ) : (
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="rounded-xl border border-hairline p-4 space-y-1.5 bg-surface shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-ink">{ach.title}</h4>
                        <span className="rounded-md bg-fill-2 px-2 py-0.5 text-xs font-semibold uppercase text-ink-2">
                          {ach.achievement_type?.replace("_", " ")}
                        </span>
                      </div>
                      <Badge variant="verified" className="text-xs">
                        Faculty Verified
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-2 leading-relaxed">
                      {ach.description}
                    </p>
                    <p className="text-xs text-ink-2 pt-1">
                      Achieved on {ach.achieved_on} • Verified by faculty
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Public Verified Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-link" />
              <span>Public Innovation Projects</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Projects validated through evidence-backed stage transitions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-xl border border-hairline p-4 space-y-2 bg-surface shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-ink">
                  AeroMesh: Decentralized Drone Telemetry Network
                </h3>
                <StageBadge stage="prototype" />
              </div>
              <p className="text-xs text-ink-2">
                Long-range mesh communication protocol for low-power aerial sensor payloads.
              </p>
              <p className="text-xs text-ink-2 pt-1">
                Faculty Mentor Reviewed • Stage 2 (Prototype) Approved
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <footer className="text-center pt-4 text-xs text-ink-2">
          <div className="flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-link" />
            <span>Campus Innovation OS • Institutional System of Record</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
