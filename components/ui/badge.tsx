import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Status is never colour-only: callers pair a badge with an icon or a text label. */
export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
  {
    variants: {
      variant: {
        default: "bg-inverse text-on-inverse",
        secondary: "bg-fill-2 text-ink",
        outline: "text-ink-2 shadow-[inset_0_0_0_1px_var(--hairline)]",
        accent: "bg-action/10 text-link",
        verified: "bg-success-soft text-success-ink",
        pending: "bg-warning-soft text-warning-ink",
        unverified: "bg-fill-2 text-ink-2",
        destructive: "bg-danger-soft text-danger-ink",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
