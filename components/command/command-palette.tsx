"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, CornerDownLeft, FileText, FolderGit2, User, Zap, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";
import { searchCommands, type CommandItem, type CommandKind } from "@/lib/command-items";
import { useFocusTrap } from "@/components/ui/modal";
import { useTheme } from "@/components/theme/theme-provider";
import { signOutAction } from "@/lib/auth/actions";
import { clearDrafts } from "@/lib/project/draft";

const KIND_ICON: Record<CommandKind, LucideIcon> = {
  Page: FileText,
  Project: FolderGit2,
  Person: User,
  Action: Zap,
};

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { resolved, setTheme } = useTheme();
  const reduce = useReducedMotion();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const uid = React.useId();

  const results = React.useMemo(() => searchCommands(query), [query]);

  // Start fresh each time the palette opens.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  }

  useFocusTrap(open, panelRef, onClose);

  const run = React.useCallback(
    async (item: CommandItem) => {
      onClose();
      if (item.href) router.push(item.href);
      else if (item.action === "toggle-theme") setTheme(resolved === "dark" ? "light" : "dark");
      else if (item.action === "new-project") router.push("/dashboard/student/projects?new=1");
      else if (item.action === "sign-out") {
        // Leave only once signed out; a failure is shown by the load-failure notice.
        await signOutAction();
        clearDrafts();
        router.push("/login");
      }
    },
    [onClose, resolved, router, setTheme]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      void run(results[active]);
    }
  };

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (typeof document === "undefined") return null;
  const activeId = results[active] ? `${uid}-opt-${active}` : undefined;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[150] flex items-start justify-center px-4 pt-[12svh]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-scrim backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={reduce ? { duration: 0.15 } : spring.sheet}
            className="glass relative w-full max-w-xl overflow-hidden rounded-2xl shadow-raised"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-5">
              <Search aria-hidden className="h-5 w-5 shrink-0 text-ink-2" strokeWidth={1.75} />
              <input
                data-autofocus
                role="combobox"
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-activedescendant={activeId}
                aria-label="Search projects, people and actions"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search projects, people, actions…"
                className="h-14 w-full bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-2"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="hidden rounded-md bg-fill-2 px-2 py-1 text-xs font-medium text-ink sm:block">esc</kbd>
            </div>
            <ul id={`${uid}-list`} ref={listRef} role="listbox" aria-label="Results" className="max-h-[50svh] overflow-y-auto p-2">
              {results.length === 0 && (
                <li role="presentation" className="px-4 py-10 text-center text-sm text-ink">
                  No results for “{query}”.
                </li>
              )}
              {results.map((item, i) => {
                const Icon = KIND_ICON[item.kind];
                const selected = i === active;
                return (
                  <li
                    key={item.id}
                    id={`${uid}-opt-${i}`}
                    data-idx={i}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(i)}
                    onClick={() => void run(item)}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2",
                      selected ? "bg-action text-on-action" : "text-ink"
                    )}
                  >
                    <Icon aria-hidden className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      {item.subtitle && <span className={cn("block truncate text-xs", selected ? "text-on-action" : "text-ink")}>{item.subtitle}</span>}
                    </span>
                    <span className={cn("text-xs", selected ? "text-on-action" : "text-ink")}>{item.kind}</span>
                    {selected && <CornerDownLeft aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-4 border-t border-hairline px-5 py-2.5 text-xs text-ink">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span className="ml-auto">⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
