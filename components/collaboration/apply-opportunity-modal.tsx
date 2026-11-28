"use client";

import * as React from "react";
import { CollaborationOpportunity } from "@/types";
import { applyForOpportunityAction } from "@/lib/collaboration/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { X, Send, ShieldAlert, CheckCircle2, Sparkles } from "lucide-react";
import { attempt } from "@/lib/attempt";

interface ApplyOpportunityModalProps {
  opportunity: CollaborationOpportunity;
  onCancel: () => void;
  onSuccess: () => void;
}

export function ApplyOpportunityModal({
  opportunity,
  onCancel,
  onSuccess,
}: ApplyOpportunityModalProps) {
  const [statement, setStatement] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (statement.trim().length < 20) {
      setError("Please provide at least 20 characters explaining your interest and qualifications.");
      return;
    }

    setLoading(true);
    setError(null);

    const result = await attempt(() => applyForOpportunityAction({
      opportunityId: opportunity.id,
      statement: statement.trim(),
    }));

    if (!result.success) {
      setError(result.error || "Failed to submit application.");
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
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-ink">
                Apply to Collaborate
              </CardTitle>
              <CardDescription className="text-xs text-ink-2">
                Submit your statement to join this innovation project team
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel} aria-label="Close" className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4 text-xs">
        {/* Opportunity Overview Card */}
        <div className="rounded-xl border border-hairline bg-fill p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-ink text-sm">{opportunity.title}</span>
            {opportunity.project?.current_stage && (
              <StageBadge stage={opportunity.project.current_stage} />
            )}
          </div>
          <p className="text-xs text-ink-2 leading-relaxed">
            {opportunity.description}
          </p>
          <div className="flex flex-wrap gap-1 pt-1">
            {opportunity.required_skills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-surface px-2 py-0.5 text-xs font-semibold text-ink border border-hairline"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-danger-soft border border-danger-line p-2.5 text-xs text-danger-ink flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="app-1" className="font-bold text-ink">
              Statement of Interest & Relevant Experience *
            </label>
            <textarea id="app-1"
              rows={4}
              placeholder="Highlight prior projects, relevant coursework, or tools you have used that match the required skills..."
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              required
              minLength={20}
              maxLength={1000}
              className="w-full rounded-lg border border-hairline p-2.5 text-xs placeholder:text-ink-2"
            />
            <p className="text-xs text-ink-2">
              Minimum 20 characters. The project lead will review your profile and statement.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-hairline">
            <Button type="button" variant="secondary" size="sm" onClick={onCancel} className="text-xs">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-action hover:bg-action-hover text-on-action font-semibold text-xs gap-1.5"
            >
              <Send className="h-3 w-3" />
              <span>{loading ? "Submitting..." : "Send Application"}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
