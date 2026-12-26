"use client";

import { useThrowAsync } from "@/components/department/use-load";
import * as React from "react";
import { attempt } from "@/lib/attempt";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { STAGE_META } from "@/lib/stages";
import { getStageRequirementsAction, setStageRequirementAction, type Requirements } from "@/lib/department/requirements";

const STAGES = ["prototype", "validation", "pilot", "launched"] as const;

export function StageRequirements() {
  const [values, setValues] = React.useState<Requirements | null>(null);
  const [message, setMessage] = React.useState("");

  const fail = useThrowAsync();
  React.useEffect(() => {
    getStageRequirementsAction().then(setValues, fail);
  }, [fail]);

  const save = async (stage: (typeof STAGES)[number]) => {
    const result = await attempt(() => setStageRequirementAction({ stage, requirement: values?.[stage] ?? "" }));
    setMessage(result.success ? `${STAGE_META[stage].label} saved.` : result.error ?? "Could not save.");
  };

  if (!values) return null;
  return (
    <section aria-labelledby="stage-req" className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
      <h2 id="stage-req" className="text-sm font-semibold text-ink">Evidence required for each stage</h2>
      <p className="text-xs text-ink-2">Students see this when they request a stage. Leave empty to use the default.</p>
      {STAGES.map((stage) => (
        <div key={stage} className="space-y-1">
          <label htmlFor={`req-${stage}`} className="text-xs font-semibold text-ink">{STAGE_META[stage].label}</label>
          <Textarea
            id={`req-${stage}`}
            rows={2}
            maxLength={500}
            placeholder={STAGE_META[stage].evidenceRequirement}
            value={values[stage] ?? ""}
            onChange={(e) => setValues({ ...values, [stage]: e.target.value })}
          />
          <Button size="sm" variant="secondary" onClick={() => save(stage)} aria-label={`Save ${STAGE_META[stage].label}`}>Save</Button>
        </div>
      ))}
      <p role="status" className="text-xs text-ink">{message}</p>
    </section>
  );
}
