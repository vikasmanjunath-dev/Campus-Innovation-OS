import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pills, 48px by default (spec), never below 44px (touch target).
 *  primary   → action blue on canvas
 *  inverse   → #1D1D1F fill, for warm/gradient backgrounds
 *  secondary → glass pill with hairline
 *  tertiary  → text link with a chevron that nudges 3px on hover
 */
export const buttonVariants = cva(
  [
    "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full",
    "font-medium leading-none tracking-[-0.011em]",
    "transition-[transform,background-color,color,opacity,box-shadow] duration-150 ease-out-expo",
    "active:scale-[.97] active:duration-100",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "motion-reduce:active:scale-100",
  ],
  {
    variants: {
      variant: {
        primary: "bg-action text-on-action hover:bg-action-hover",
        inverse: "bg-inverse text-on-inverse hover:opacity-90",
        secondary:
          "glass text-ink shadow-[inset_0_0_0_1px_var(--hairline)] hover:bg-fill-2 [border:0]",
        ghost: "text-ink hover:bg-fill-2",
        destructive: "bg-danger-soft text-danger-ink hover:bg-danger/20",
        tertiary: "h-auto min-h-11 rounded-md px-1 text-link hover:underline underline-offset-4",
      },
      size: {
        sm: "min-h-11 px-5 text-sm", // 44px
        md: "min-h-12 px-7 text-base", // 48px
        icon: "h-11 w-11 p-0", // 44px
      },
      block: { true: "w-full", false: "" },
    },
    compoundVariants: [{ variant: "tertiary", size: ["sm", "md"], className: "px-1" }],
    defaultVariants: { variant: "primary", size: "md", block: false },
  }
);

type CommonProps = VariantProps<typeof buttonVariants> & {
  loading?: boolean;
  /** Tertiary links show a chevron that nudges right on hover. */
  chevron?: boolean;
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    CommonProps {}

function Inner({ loading, chevron, children, variant }: Pick<CommonProps, "loading" | "chevron" | "variant"> & { children: React.ReactNode }) {
  return (
    <>
      {loading && <Loader2 aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" strokeWidth={1.75} />}
      {children}
      {variant === "tertiary" && chevron !== false && (
        <ChevronRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-[3px] motion-reduce:transform-none" strokeWidth={1.75} />
      )}
    </>
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, loading, chevron, children, disabled, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    >
      <Inner loading={loading} chevron={chevron} variant={variant}>
        {children}
      </Inner>
    </button>
  )
);
Button.displayName = "Button";

export interface ButtonLinkProps
  extends Omit<React.ComponentProps<typeof Link>, "className">,
    CommonProps {
  className?: string;
}

/** A real link styled as a button — never nest <button> inside <a>. */
export const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  ({ className, variant, size, block, loading: _l, chevron, children, ...props }, ref) => (
    <Link ref={ref} className={cn(buttonVariants({ variant, size, block }), className)} {...props}>
      <Inner chevron={chevron} variant={variant}>
        {children}
      </Inner>
    </Link>
  )
);
ButtonLink.displayName = "ButtonLink";
