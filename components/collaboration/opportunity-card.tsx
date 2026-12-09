"use client";

import * as React from "react";
import { CollaborationOpportunity } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StageBadge } from "@/components/ui/stage-badge";
import { Users, Clock, Send, Sparkles, Briefcase } from "lucide-react";
import { formatDate } from "@/lib/format";

interface OpportunityCardProps {
  opportunity: CollaborationOpportunity;
  onApply: (opportunity: CollaborationOpportunity) => void;
  hasApplied?: boolean;
}

export function OpportunityCard({
  opportunity,
  onApply,
  hasApplied = false,
}: OpportunityCardProps) {
  return (
    <Card className="hover:border-action/30 transition-all shadow-xs flex flex-col justify-between">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {opportunity.project?.current_stage && (
              <StageBadge stage={opportunity.project.current_stage} />
            )}
            <span className="text-xs text-ink-2">•</span>
            <span className="text-xs font-medium text-ink-2 truncate">
              Lead: {opportunity.owner?.display_name || "Project Lead"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-bold text-success-ink border border-success-line">
              <Users className="h-3 w-3 text-success-ink" />
              <span>{opportunity.spots_available} spot{opportunity.spots_available > 1 ? "s" : ""} left</span>
            </span>
          </div>
        </div>

        <div className="pt-2">
          <CardTitle className="text-base font-bold text-ink leading-snug">
            {opportunity.title}
          </CardTitle>
          <p className="text-xs font-semibold text-link mt-0.5">
            Project: {opportunity.project?.title || "Innovation Project"}
          </p>
        </div>

        <CardDescription className="text-xs text-ink-2 leading-relaxed mt-2 line-clamp-3">
          {opportunity.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {/* Expected Contribution */}
        <div className="rounded-lg bg-fill p-2.5 border border-hairline flex items-start gap-2 text-xs text-ink-2">
          <Briefcase className="h-3.5 w-3.5 text-link shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-ink">Expected Commitment:</span>
            <p className="text-xs text-ink-2 leading-tight">
              {opportunity.expected_contribution}
            </p>
          </div>
        </div>

        {/* Required Skills */}
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-2">
            Target Skills Needed:
          </span>
          <div className="flex flex-wrap gap-1">
            {opportunity.required_skills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-action/10 px-2 py-0.5 text-xs font-semibold text-link border border-action/30"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="flex items-center justify-between pt-2 border-t border-hairline">
          <span className="text-xs text-ink-2">
            Posted {formatDate(opportunity.created_at)}
          </span>

          <Button
            size="sm"
            onClick={() => onApply(opportunity)}
            disabled={hasApplied}
            className={`h-8 text-xs font-semibold gap-1.5 ${
              hasApplied
                ? "bg-fill-2 text-ink-2 cursor-not-allowed"
                : "bg-action hover:bg-action-hover text-on-action"
            }`}
          >
            <Send className="h-3 w-3" />
            <span>{hasApplied ? "Application Submitted" : "Apply to Collaborate"}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
