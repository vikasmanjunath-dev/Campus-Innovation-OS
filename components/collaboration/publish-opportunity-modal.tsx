"use client";

import * as React from "react";
import { publishOpportunityAction } from "@/lib/collaboration/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, Award, ShieldAlert } from "lucide-react";
import { attempt } from "@/lib/attempt";

interface PublishOpportunityModalProps {
  onCancel: () => void;
  onSuccess: () => void;
  projectOptions?: { id: string; title: string }[];
}

export function PublishOpportunityModal({
  onCancel,
  onSuccess,
  projectOptions = [],
}: PublishOpportunityModalProps) {
  const [picked, setProjectId] = React.useState("");
  // The projects may load after the form opens, so the default is derived, not captured.
  const projectId = picked || projectOptions[0]?.id || "";
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [expectedContribution, setExpectedContribution] = React.useState("");
  // Text, not a number, so the field can be cleared and retyped; the value is checked on publish.
  const [spotsAvailable, setSpotsAvailable] = React.useState("1");

  // Skill tags
  const [skillInput, setSkillInput] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>(["Next.js", "TypeScript"]);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const removeSkill = (sk: string) => {
    setSkills(skills.filter((s) => s !== sk));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      setError("Create a project first, then publish an opportunity for it.");
      return;
    }
    // A skill typed but not yet added is still meant to be included.
    const pending = skillInput.trim();
    const requiredSkills = pending && !skills.includes(pending) ? [...skills, pending] : skills;
    if (requiredSkills.length === 0) {
      setError("Please add at least one required skill tag.");
      return;
    }

    setLoading(true);
    setError(null);

    const result = await attempt(() => publishOpportunityAction({
      projectId,
      title: title.trim(),
      description: description.trim(),
      requiredSkills,
      spotsAvailable: Number(spotsAvailable),
      expectedContribution: expectedContribution.trim(),
    }));

    if (!result.success) {
      setError(result.error || "Failed to publish opportunity.");
      setLoading(false);
      return;
    }

    setLoading(false);
    onSuccess();
  };

  return (
    <Card className="border-action/30 shadow-rest">
      <CardHeader className="border-b border-hairline bg-fill pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-action/10 text-link">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-ink">
                Publish Collaboration Opportunity
              </CardTitle>
              <CardDescription className="text-xs text-ink-2">
                Recruit specialized student talent across departments for your project
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel} aria-label="Close" className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {error && (
            <div role="alert" className="rounded-lg bg-danger-soft border border-danger-line p-2.5 text-xs text-danger-ink flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Project selector */}
          <div className="space-y-1">
            <label htmlFor="pub-1" className="font-bold text-ink">Select Project *</label>
            <select id="pub-1"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-lg border border-hairline bg-surface p-2 text-xs"
            >
              {projectOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.title}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label htmlFor="pub-2" className="font-bold text-ink">Opportunity Role Title *</label>
            <Input id="pub-2"
              placeholder="e.g., Computer Vision Model Optimization Lead"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={3}
              maxLength={120}
              className="text-xs"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label htmlFor="pub-3" className="font-bold text-ink">Opportunity Description *</label>
            <textarea maxLength={1500} id="pub-3"
              rows={3}
              placeholder="Describe the technical challenges, goals, and what the student will build..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              minLength={20}
              className="w-full rounded-lg border border-hairline p-2 text-xs placeholder:text-ink-2"
            />
          </div>

          {/* Skills Required */}
          <div className="space-y-1.5">
            <label htmlFor="pub-4" className="font-bold text-ink">Required Skills *</label>
            <div className="flex gap-2">
              <Input maxLength={40} id="pub-4"
                placeholder="Add skill tag (e.g. PyTorch, React, CAD)..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                className="text-xs"
              />
              <Button type="button" onClick={addSkill} size="sm" variant="secondary" className="h-9 gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {skills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1 rounded-md bg-action/10 px-2 py-0.5 text-xs font-semibold text-link border border-action/30"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() => removeSkill(sk)}
                  aria-label={`Remove ${sk}`}
                    className="hover:text-danger-ink transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Grid: Spots & Commitment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="pub-5" className="font-bold text-ink">Open Collaborator Spots *</label>
              <Input id="pub-5"
                type="number"
                min={1}
                max={10}
                value={spotsAvailable}
                onChange={(e) => setSpotsAvailable(e.target.value)}
                required
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-6" className="font-bold text-ink">Expected Weekly Contribution *</label>
              <Input maxLength={600} id="pub-6"
                placeholder="e.g., 4-6 hours/week for 6 weeks"
                value={expectedContribution}
                onChange={(e) => setExpectedContribution(e.target.value)}
                required
                minLength={10}
                className="text-xs"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button type="button" variant="secondary" size="sm" onClick={onCancel} className="text-xs">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs"
            >
              {loading ? "Publishing..." : "Publish to Collaboration Hub"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
