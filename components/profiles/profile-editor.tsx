"use client";

import type { z } from "zod";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  profileEditSchema,
  calculateProfileCompleteness,
  type ProfileEditInput,
} from "@/lib/validation/profile";
import { getMyAchievementsAction, updateProfileAction } from "@/lib/profile/actions";
import { isDemoMode } from "@/lib/site";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Lock,
  Globe,
  Building,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Github,
  Linkedin,
  Link as LinkIcon,
} from "lucide-react";

interface ProfileEditorProps {
  initialProfile: ProfileEditInput;
}

/** Copies the public address of the profile, and says so (or says why it could not). */
function CopyProfileLink({ slug }: { slug: string }) {
  const [note, setNote] = React.useState("");
  return (
    <p className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="tertiary"
        size="sm"
        chevron={false}
        // The clipboard is missing on insecure origins; the refusal path shows the address instead.
        onClick={() =>
          Promise.resolve().then(() => navigator.clipboard.writeText(`${window.location.origin}/u/${slug}`)).then(
            () => setNote("Link copied. It works once your changes are saved."),
            () => setNote(`Copy this address: ${window.location.origin}/u/${slug}`),
          )
        }
      >
        Copy profile link
      </Button>
      <span role="status" className="text-xs text-ink-2">{note}</span>
    </p>
  );
}

export function ProfileEditor({ initialProfile }: ProfileEditorProps) {
  const [isSaving, setIsSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  const [skillInput, setSkillInput] = React.useState("");
  const [interestInput, setInterestInput] = React.useState("");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof profileEditSchema>, unknown, ProfileEditInput>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: initialProfile,
  });

  const watchedSkills = useWatch({ control, name: "skills" }) || [];
  const watchedInterests = useWatch({ control, name: "interests" }) || [];
  const watchedVisibility = useWatch({ control, name: "visibility" });
  const currentValues = useWatch({ control });

  // Live mode counts the person's own records; the demo profile ships with sample achievements.
  const [achievementCount, setAchievementCount] = React.useState(isDemoMode ? 1 : 0);
  React.useEffect(() => {
    if (!isDemoMode) getMyAchievementsAction().then((r) => setAchievementCount(r.items.length)).catch(() => {});
  }, []);

  const completeness = calculateProfileCompleteness(
    {
      display_name: currentValues.displayName,
      bio: currentValues.bio,
      programme: currentValues.programme,
      study_year: Number(currentValues.studyYear) || null,
      skills: watchedSkills,
      github_url: currentValues.githubUrl,
      linkedin_url: currentValues.linkedinUrl,
      website_url: currentValues.websiteUrl,
    },
    achievementCount
  );

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !watchedSkills.includes(trimmed)) {
      setValue("skills", [...watchedSkills, trimmed], { shouldValidate: true });
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setValue(
      "skills",
      watchedSkills.filter((s) => s !== skillToRemove),
      { shouldValidate: true }
    );
  };

  const addInterest = () => {
    const trimmed = interestInput.trim();
    if (trimmed && !watchedInterests.includes(trimmed)) {
      setValue("interests", [...watchedInterests, trimmed], { shouldValidate: true });
      setInterestInput("");
    }
  };

  const removeInterest = (interestToRemove: string) => {
    setValue(
      "interests",
      watchedInterests.filter((i) => i !== interestToRemove),
      { shouldValidate: true }
    );
  };

  const onSubmit = async (data: ProfileEditInput) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await updateProfileAction(data);
      if (res.success) {
        setFeedback({ type: "success", message: "Profile updated successfully." });
      } else {
        setFeedback({ type: "error", message: res.error || "Failed to update profile." });
      }
    } catch {
      setFeedback({ type: "error", message: "An unexpected error occurred." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-hairline shadow-xs">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-ink">
              Campus Builder Profile Settings
            </CardTitle>
            <CardDescription className="text-xs">
              Manage your academic credentials, technical skills, and public visibility controls.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink-2">Completeness:</span>
            <div className="flex items-center gap-1.5">
              <div className="meter w-24 bg-fill-3 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-action h-full rounded-full transition-all duration-300"
                  style={{ width: `${completeness.percentage}%` }}
                />
              </div>
              <span className="text-xs font-bold text-link">
                {completeness.percentage}%
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {feedback && (
          <div
            className={`mb-5 rounded-lg p-3 text-xs flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-success-soft text-success-ink border border-success-line"
                : "bg-danger-soft text-danger-ink border border-danger-line"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success-ink" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-danger-ink" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            // A skill or interest typed but not yet added is still meant to be saved.
            addSkill();
            addInterest();
            void handleSubmit(onSubmit)(e);
          }}
          className="space-y-6">
          {/* Section 1: Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="pf-displayName" className="text-xs font-semibold text-ink">Display Name</label>
              <Input maxLength={60} id="pf-displayName" {...register("displayName")} placeholder="Aarav Sharma" />
              {errors.displayName && (
                <p className="text-xs text-danger-ink">{errors.displayName.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-slug" className="text-xs font-semibold text-ink">
                Public Profile Handle (/u/[slug])
              </label>
              <Input maxLength={30} id="pf-slug" {...register("slug")} placeholder="aarav-sharma" />
              {/* Keyed by the handle, so an old "copied" note does not stay after an edit. */}
              {watchedVisibility === "public" && profileEditSchema.shape.slug.safeParse(currentValues.slug).success && (
                <CopyProfileLink key={currentValues.slug} slug={currentValues.slug!} />
              )}
              {errors.slug && (
                <p className="text-xs text-danger-ink">{errors.slug.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="pf-bio" className="text-xs font-semibold text-ink">Builder Bio</label>
            <textarea maxLength={500} id="pf-bio"
              {...register("bio")}
              rows={3}
              placeholder="Tell mentors and collaborators about what you build, your domain interests, and key technical achievements..."
              className="w-full rounded-md border border-hairline bg-transparent px-3 py-2 text-xs shadow-xs placeholder:text-ink-2"
            />
            {errors.bio && (
              <p className="text-xs text-danger-ink">{errors.bio.message}</p>
            )}
          </div>

          {/* Section 2: Academic Affiliation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="pf-programme" className="text-xs font-semibold text-ink">Academic Programme</label>
              <Input maxLength={100} id="pf-programme"
                {...register("programme")}
                placeholder="B.Tech Computer Science & Engineering"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="pf-studyYear" className="text-xs font-semibold text-ink">Current Study Year</label>
              <select id="pf-studyYear"
                {...register("studyYear")}
                className="w-full rounded-md border border-hairline bg-surface px-3 py-2 h-8 text-xs shadow-xs"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
                <option value={5}>5th Year (Dual Degree)</option>
              </select>
            </div>
          </div>

          {/* Section 3: Skills Management */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink">
              Technical Skills & Competencies
            </label>
            <div className="flex gap-2">
              <Input maxLength={40}
                aria-label="Add a skill"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type skill (e.g. Next.js, LoRaWAN) and press Enter"
                className="text-xs"
              />
              <Button type="button" onClick={addSkill} variant="secondary" size="sm" className="gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {watchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-md bg-fill-2 px-2.5 py-1 text-xs font-medium text-ink border border-hairline"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                    className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink">
              Interests
            </label>
            <div className="flex gap-2">
              <Input maxLength={40}
                aria-label="Add an interest"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addInterest();
                  }
                }}
                placeholder="Type an interest (e.g. robotics, agritech) and press Enter"
                className="text-xs"
              />
              <Button type="button" onClick={addInterest} variant="secondary" size="sm" className="gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {watchedInterests.map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center gap-1 rounded-md bg-fill-2 px-2.5 py-1 text-xs font-medium text-ink border border-hairline"
                >
                  <span>{interest}</span>
                  <button
                    type="button"
                    onClick={() => removeInterest(interest)}
                  aria-label={`Remove ${interest}`}
                    className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-ink-2 hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Section 4: External Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="pf-githubUrl" className="text-xs font-semibold text-ink flex items-center gap-1">
                <Github className="h-3.5 w-3.5" />
                <span>GitHub Profile</span>
              </label>
              <Input maxLength={200} id="pf-githubUrl" {...register("githubUrl")} placeholder="https://github.com/..." />
            </div>
            <div className="space-y-1">
              <label htmlFor="pf-linkedinUrl" className="text-xs font-semibold text-ink flex items-center gap-1">
                <Linkedin className="h-3.5 w-3.5" />
                <span>LinkedIn Profile</span>
              </label>
              <Input maxLength={200} id="pf-linkedinUrl" {...register("linkedinUrl")} placeholder="https://linkedin.com/in/..." />
            </div>
            <div className="space-y-1">
              <label htmlFor="pf-websiteUrl" className="text-xs font-semibold text-ink flex items-center gap-1">
                <LinkIcon className="h-3.5 w-3.5" />
                <span>Portfolio Website</span>
              </label>
              <Input maxLength={200} id="pf-websiteUrl" {...register("websiteUrl")} placeholder="https://..." />
            </div>
          </div>

          {/* Section 5: Institutional Visibility Controls */}
          <div className="rounded-xl border border-hairline bg-fill p-4 space-y-3">
            <div>
              <h3 className="text-xs font-bold text-ink">
                Institutional Visibility & Privacy Setting
              </h3>
              <p className="text-xs text-ink-2">
                Choose who can view your profile information. Private by default.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label
                className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-all ${
                  watchedVisibility === "private"
                    ? "border-action/30 bg-surface shadow-xs font-semibold"
                    : "border-hairline bg-surface/50 text-ink-2"
                }`}
              >
                <input
                  type="radio"
                  value="private"
                  {...register("visibility")}
                  className="mt-0.5"
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs">
                    <Lock className="h-3.5 w-3.5 text-link" />
                    <span>Private (Default)</span>
                  </div>
                  <p className="text-xs text-ink-2 font-normal">
                    Visible only to you and assigned mentors.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-all ${
                  watchedVisibility === "institution_only"
                    ? "border-action/30 bg-surface shadow-xs font-semibold"
                    : "border-hairline bg-surface/50 text-ink-2"
                }`}
              >
                <input
                  type="radio"
                  value="institution_only"
                  {...register("visibility")}
                  className="mt-0.5"
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs">
                    <Building className="h-3.5 w-3.5 text-link" />
                    <span>Institution Only</span>
                  </div>
                  <p className="text-xs text-ink-2 font-normal">
                    Visible to verified faculty and students at your institution.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-all ${
                  watchedVisibility === "public"
                    ? "border-action/30 bg-surface shadow-xs font-semibold"
                    : "border-hairline bg-surface/50 text-ink-2"
                }`}
              >
                <input
                  type="radio"
                  value="public"
                  {...register("visibility")}
                  className="mt-0.5"
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-xs">
                    <Globe className="h-3.5 w-3.5 text-success-ink" />
                    <span>Public Profile</span>
                  </div>
                  <p className="text-xs text-ink-2 font-normal">
                    Accessible via /u/[slug] link.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs h-9 px-6"
            >
              {isSaving ? "Saving Changes..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
