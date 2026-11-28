import * as React from "react";
import { cn } from "@/lib/utils";

/** Brand mark: a sunrise squircle with a spark. Replace with the campus logo when supplied. */
export function LogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  // A page shows several logos; each needs its own gradient id.
  const gradient = React.useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="Campus Innovation OS"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD60A" />
          <stop offset="0.45" stopColor="#FF9F0A" />
          <stop offset="1" stopColor="#FF5E7E" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9.5" fill={`url(#${gradient})`} />
      <path
        d="M16 6.5c.6 4.6 2.9 6.9 9.5 9.5-6.6 2.6-8.9 4.9-9.5 9.5-.6-4.6-2.9-6.9-9.5-9.5 6.6-2.6 8.9-4.9 9.5-9.5Z"
        fill="#1D1D1F"
      />
    </svg>
  );
}

export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={compact ? 28 : 32} />
      <span className="font-display text-[19px] font-bold leading-none tracking-[-0.02em] text-ink">
        Campus Innovation OS
      </span>
    </span>
  );
}
