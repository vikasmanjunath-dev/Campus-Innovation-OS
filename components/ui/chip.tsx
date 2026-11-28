"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** 32px chip. Pass `onRemove` to make it removable, `selected`+`onClick` for filter chips. */
export function Chip({
  children,
  selected,
  onClick,
  onRemove,
  className,
}: {
  children: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}) {
  const base = cn(
    "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
    selected ? "bg-inverse text-on-inverse" : "bg-fill-2 text-ink",
    className
  );
  if (onClick) {
    return (
      <button type="button" aria-pressed={!!selected} onClick={onClick} className={cn(base, "relative before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-['']")}>
        {children}
      </button>
    );
  }
  return (
    <span className={base}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${typeof children === "string" ? children : "item"}`}
          className="-mr-1 flex h-6 w-6 items-center justify-center rounded-full text-ink-2 hover:bg-fill-3 hover:text-ink"
        >
          <X aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      )}
    </span>
  );
}
