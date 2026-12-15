"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/** iOS-sized switch: 51×31. The hit area is padded to 44px tall. */
export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn("group relative inline-flex h-11 shrink-0 items-center rounded-full", className)}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "relative block h-[31px] w-[51px] rounded-full transition-colors duration-200",
          checked ? "bg-success" : "bg-fill-3 shadow-[inset_0_0_0_1px_var(--control-line)]"
        )}
      >
        <span
          className={cn(
            "absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.15),0_1px_1px_rgba(0,0,0,.16)]",
            "transition-transform duration-200 ease-out-expo",
            checked && "translate-x-5"
          )}
        />
      </span>
    </button>
  )
);
Switch.displayName = "Switch";
