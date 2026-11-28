import * as React from "react";
import { cn, initialsOf } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

export function Avatar({ name, size = "md", className, ...props }: AvatarProps) {
  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        "relative flex shrink-0 select-none items-center justify-center rounded-full bg-gradient-build font-semibold text-white",
        SIZES[size],
        className
      )}
      {...props}
    >
      <span aria-hidden>{initialsOf(name)}</span>
    </div>
  );
}
