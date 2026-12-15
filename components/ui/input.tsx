import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* 16px text on purpose: anything smaller makes iOS Safari zoom the page on focus. */
const control =
  "w-full rounded-lg bg-surface px-4 text-[16px] leading-6 text-ink placeholder:text-ink-2/80 " +
  "shadow-[inset_0_0_0_1px_var(--control-line)] transition-[box-shadow] duration-150 " +
  "hover:shadow-[inset_0_0_0_1px_rgb(var(--ink-2))] " +
  "focus-visible:shadow-[inset_0_0_0_1.5px_rgb(var(--action))] " +
  "aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_rgb(var(--danger-ink))] " +
  "disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-fill";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(control, "h-12 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium", className)}
    {...props}
  />
));
Input.displayName = "Input";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, rows = 3, ...props }, ref) => (
    <textarea ref={ref} rows={rows} className={cn(control, "min-h-[96px] resize-y py-3", className)} {...props} />
  )
);
Textarea.displayName = "Textarea";

const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select ref={ref} className={cn(control, "h-12 appearance-none pr-11", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        strokeWidth={1.75}
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2"
      />
    </div>
  )
);
Select.displayName = "Select";

export { Input, Textarea, Select };
