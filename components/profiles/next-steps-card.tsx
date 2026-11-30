"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getNextStepsAction } from "@/lib/profile/next-steps-actions";
import { useLoad } from "@/lib/hooks";

type Steps = Awaited<ReturnType<typeof getNextStepsAction>>;

/** Shown until every step is done. It is only a hint, so a failed read shows nothing. */
export function NextStepsCard({ onEditProfile }: { onEditProfile: () => void }) {
  const [steps, setSteps] = React.useState<Steps>([]);
  useLoad(React.useCallback(() => getNextStepsAction().then(setSteps, () => {}), []));

  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;

  const action = "inline-flex min-h-[44px] items-center text-sm text-link hover:underline";
  return (
    <Card className="p-6">
      <section aria-labelledby="next-steps">
        <h2 id="next-steps" className="text-base font-bold text-ink">
          Complete your profile
        </h2>
        <p className="text-xs text-ink-2">
          {done} of {steps.length} done
        </p>
        <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.id} className="flex min-h-[44px] items-center gap-2">
              {s.done ? (
                <Check aria-hidden className="h-4 w-4 text-success-ink" />
              ) : (
                <Circle aria-hidden className="h-4 w-4 text-ink-2" />
              )}
              {s.done ? (
                <span className="text-sm text-ink-2">
                  {s.label}
                  <span className="sr-only"> (done)</span>
                </span>
              ) : s.id === "work" ? (
                <Link href="/dashboard/student/projects" className={action}>
                  {s.label}
                </Link>
              ) : (
                <button type="button" onClick={onEditProfile} className={action}>
                  {s.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
