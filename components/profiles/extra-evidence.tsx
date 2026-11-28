"use client";

import { X } from "lucide-react";
import { FileDrop } from "@/components/ui/file-drop";

export const MAX_EXTRA_FILES = 4;

/** Additional evidence beyond the first file; the parent validates and keeps the list. */
export function ExtraEvidence({
  files,
  onAdd,
  onRemove,
  disabled,
}: {
  files: File[];
  onAdd: (file: File) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <ul className="space-y-1">
        {files.map((f, i) => (
          <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-fill px-3 py-1.5 text-sm text-ink">
            <span className="min-w-0 truncate">{f.name}</span>
            <button type="button" disabled={disabled} onClick={() => onRemove(i)} aria-label={`Remove ${f.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-fill-2">
              <X aria-hidden className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      {files.length < MAX_EXTRA_FILES && (
        <FileDrop
          label={`More evidence (optional, ${MAX_EXTRA_FILES - files.length} left)`}
          file={null}
          onPick={onAdd}
          onClear={() => {}}
          disabled={disabled}
        />
      )}
    </div>
  );
}
