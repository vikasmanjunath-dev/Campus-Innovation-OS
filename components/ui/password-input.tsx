"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "./input";

/** Password field with a show/hide toggle (44px target, announced as a pressed toggle). */
export const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <Input ref={ref} type={show ? "text" : "password"} className={"pr-12 " + (className ?? "")} {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-2 hover:bg-fill-2 hover:text-ink"
      >
        {show ? <EyeOff aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Eye aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />}
      </button>
    </div>
  );
});
PasswordInput.displayName = "PasswordInput";
