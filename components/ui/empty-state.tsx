import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** 64px icon, a title, one action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-14 text-center", className)}>
      <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-fill-2 text-ink-2">
        <Icon aria-hidden className="h-7 w-7" strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      {description && <p className="max-w-sm text-sm text-ink-2">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
