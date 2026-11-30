"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";
import { useMounted } from "@/lib/hooks";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Keeps Tab / Shift+Tab inside `container` and restores focus to the opener on close. */
export function useFocusTrap(active: boolean, container: React.RefObject<HTMLElement | null>, onEscape?: () => void) {
  // Keep the latest handler without re-running the trap (dismissible can change while open).
  const escapeRef = React.useRef(onEscape);
  React.useLayoutEffect(() => {
    escapeRef.current = onEscape;
  });

  React.useEffect(() => {
    if (!active) return;
    const node = container.current;
    if (!node) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);

    // Focus the first control that is not the close button; fall back to the panel.
    const initial = node.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0] ?? node;
    initial.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        escapeRef.current?.();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        node.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (current === first || !node.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !node.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}

function useScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return;
    const { overflow, paddingRight } = document.body.style;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [active]);
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  /** Sticky footer: thumb-reachable actions on mobile. */
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  /** Block dismissal while saving. */
  dismissible?: boolean;
  className?: string;
}

const WIDTH = { sm: "sm:max-w-md", md: "sm:max-w-xl", lg: "sm:max-w-3xl" };

/**
 * Accessible dialog: role=dialog + aria-modal, labelled, focus-trapped, Esc / scrim to close,
 * scroll-locked. A centred 28px card on ≥640px and a bottom sheet on phones.
 */
export function Modal({ open, onClose, title, description, children, footer, size = "md", dismissible = true, className }: ModalProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const uid = React.useId();
  const titleId = `m-title-${uid}`;
  const descId = `m-desc-${uid}`;

  const close = React.useCallback(() => {
    if (dismissible) onClose();
  }, [dismissible, onClose]);

  // Wait for the portal to mount so the panel exists when the trap attaches.
  useFocusTrap(open && mounted, panelRef, close);
  useScrollLock(open);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-scrim backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            transition={reduce ? { duration: 0.15 } : spring.sheet}
            className={cn(
              "relative flex max-h-[92svh] w-full flex-col overflow-hidden bg-surface text-ink shadow-raised outline-none",
              "rounded-t-2xl sm:rounded-2xl",
              WIDTH[size],
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
              <div className="min-w-0 space-y-1">
                <h2 id={titleId} className="text-xl font-semibold tracking-[-0.024em]">
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="text-sm text-ink-2">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                disabled={!dismissible}
                aria-label="Close dialog"
                className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-fill-2 hover:text-ink disabled:opacity-40"
              >
                <X aria-hidden className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
            {footer && (
              <div className="pb-safe flex flex-col-reverse gap-2 border-t border-hairline bg-surface/90 px-6 pt-4 sm:flex-row sm:justify-end">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
