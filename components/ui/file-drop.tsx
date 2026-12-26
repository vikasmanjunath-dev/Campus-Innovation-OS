"use client";

import * as React from "react";
import { FileText, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const EVIDENCE_MIMES = ["application/pdf", "image/png", "image/jpeg", "image/webp"] as const;
export type EvidenceMime = (typeof EVIDENCE_MIMES)[number];
export const EVIDENCE_MAX_BYTES = 10 * 1024 * 1024;

/** Returns an error message, or null when the file is acceptable. */
export function validateEvidence(file: File): string | null {
  if (file.size === 0) return "That file is empty. Choose the PDF or image that shows your work.";
  if (file.size > EVIDENCE_MAX_BYTES) return "That file is over 10 MB. Choose a smaller PDF or image.";
  if (!(EVIDENCE_MIMES as readonly string[]).includes(file.type))
    return "Unsupported file type. Use a PDF, PNG, JPEG or WebP.";
  return null;
}

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(2)} MB`;

interface FileDropProps {
  file: { name: string; size: number } | null;
  onPick: (file: File) => void;
  onClear: () => void;
  error?: string | null;
  label?: string;
  hint?: string;
  disabled?: boolean;
}

/** Keyboard-operable drag-and-drop file picker. Limits are shown before the user picks. */
export function FileDrop({
  file,
  onPick,
  onClear,
  error,
  label = "Evidence file",
  hint = "PDF, PNG, JPEG or WebP · up to 10 MB",
  disabled,
}: FileDropProps) {
  const [over, setOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const id = React.useId();

  const take = (f?: File | null) => {
    if (f) onPick(f);
  };

  return (
    <div className="space-y-1.5">
      <span id={`${id}-l`} className="block text-sm font-medium text-ink">
        {label}
      </span>

      {file ? (
        <div className="flex items-center gap-3 rounded-xl bg-fill p-3">
          <FileText aria-hidden className="h-5 w-5 shrink-0 text-link" strokeWidth={1.75} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <p className="text-xs text-ink-2">{mb(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-2 hover:bg-fill-2 hover:text-ink"
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            take(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
            over ? "border-action bg-fill-2" : "border-fill-3 bg-fill hover:bg-fill-2",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          <Upload aria-hidden className="h-5 w-5 text-link" strokeWidth={1.75} />
          <span className="text-sm font-medium text-ink">Drop a file here or browse</span>
          <span className="text-xs text-ink-2">
            {hint}
          </span>
          <span className="sr-only">for {label}</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        accept=".pdf,image/png,image/jpeg,image/webp"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div aria-live="polite">{error && <p className="text-xs font-medium text-danger-ink">{error}</p>}</div>
    </div>
  );
}
