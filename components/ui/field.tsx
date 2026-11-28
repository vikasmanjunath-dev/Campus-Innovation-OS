"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: React.ReactNode;
  /** Helper text shown under the control (kept visible when there is no error). */
  hint?: React.ReactNode;
  /** Inline validation message. Shown on blur by react-hook-form's `mode: "onTouched"`. */
  error?: string;
  required?: boolean;
  className?: string;
  // The control receives id and aria props, so its props are open.
  children: React.ReactElement<Record<string, any>>;
}

/**
 * Label + control + hint + error, wired for assistive tech:
 * htmlFor/id, aria-invalid, aria-describedby, and a polite live error message.
 */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const uid = React.useId();
  const id = children.props.id ?? `f-${uid}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [children.props["aria-describedby"], hintId, errId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-danger-ink">
            *
          </span>
        )}
      </label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        "aria-required": required || undefined,
      })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-2">
          {hint}
        </p>
      )}
      <div aria-live="polite">
        {error && (
          <p id={errId} className="flex items-start gap-1.5 text-xs font-medium text-danger-ink">
            <AlertCircle aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/** Inline form-level error banner (server errors). Announced immediately. */
export function FormError({ children, className }: { children: React.ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className={cn("flex items-start gap-2.5 rounded-lg bg-danger-soft p-3 text-sm text-danger-ink", className)}
    >
      <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
      <span>{children}</span>
    </div>
  );
}
