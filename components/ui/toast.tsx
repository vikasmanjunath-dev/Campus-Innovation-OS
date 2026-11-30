"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

type Tone = "success" | "error" | "info";
interface ToastInput {
  title: string;
  description?: string;
  tone?: Tone;
  /** Undo action for destructive operations. */
  action?: { label: string; onClick: () => void };
  /** ms; 0 = sticky. Defaults to 6000 (8000 with an action). */
  duration?: number;
}
interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = React.createContext<{ toast: (t: ToastInput) => void } | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const ICON_TONE = { success: "text-success-ink", error: "text-danger-ink", info: "text-link" };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const seq = React.useRef(0);
  const timers = React.useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = React.useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
  }, []);

  const toast = React.useCallback(
    (input: ToastInput) => {
      const id = ++seq.current;
      setItems((xs) => [...xs.slice(-2), { ...input, id }]);
      const d = input.duration ?? (input.action ? 8000 : 6000);
      if (d > 0) timers.current.set(id, setTimeout(() => dismiss(id), d));
    },
    [dismiss]
  );

  const value = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Live region lives outside the animated list so it is always announced. */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-3 z-[200] flex flex-col items-center gap-2 px-4 pt-safe"
      >
        <AnimatePresence initial={false}>
          {items.map((t) => {
            const tone = t.tone ?? "info";
            const Icon = ICON[tone];
            return (
              <motion.div
                key={t.id}
                layout
                role={tone === "error" ? "alert" : "status"}
                initial={{ opacity: 0, y: -16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={spring.snappy}
                className="glass pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full py-2 pl-4 pr-2 shadow-raised"
              >
                <Icon aria-hidden className={cn("h-5 w-5 shrink-0", ICON_TONE[tone])} strokeWidth={1.75} />
                <div className="min-w-0 flex-1 py-1">
                  <p className="truncate text-sm font-medium text-ink">{t.title}</p>
                  {t.description && <p className="truncate text-xs text-ink-2">{t.description}</p>}
                </div>
                {t.action && (
                  <button
                    type="button"
                    onClick={() => {
                      t.action!.onClick();
                      dismiss(t.id);
                    }}
                    className="flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold text-link hover:bg-fill-2"
                  >
                    {t.action.label}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-fill-2 hover:text-ink"
                >
                  <X aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
