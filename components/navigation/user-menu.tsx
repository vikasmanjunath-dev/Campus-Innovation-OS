"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ThemeSegmented } from "@/components/theme/theme-toggle";
import { signOutAction } from "@/lib/auth/actions";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { RoleConfig } from "./nav-config";
import { clearDrafts } from "@/lib/project/draft";

/** Avatar button + popover menu (Esc / outside-click closes, focus returns to the button). */
export function UserMenu({ name, role }: { name: string; role: RoleConfig }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const wrap = React.useRef<HTMLDivElement>(null);
  const btn = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const signOut = async () => {
    setBusy(true);
    try {
      await signOutAction();
      clearDrafts();
      router.push("/login");
    } catch {
      toast({ tone: "error", title: "Couldn’t sign out", description: "Check your connection and try again." });
      setBusy(false);
    }
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={btn}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-2.5 rounded-full pl-1 pr-1 transition-colors hover:bg-fill-2 sm:pr-3"
      >
        <Avatar name={name || "Account"} size="sm" />
        <span className="sr-only">Account menu</span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-[140px] truncate text-sm font-semibold leading-tight text-ink">{name || "Account"}</span>
          <span className="block max-w-[140px] truncate text-xs leading-tight text-ink-2">{role.badge}</span>
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Account"
          className="glass absolute right-0 top-[calc(100%+8px)] z-50 w-72 origin-top-right animate-toast-in rounded-xl p-2 shadow-raised"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink">{name || "Account"}</p>
            <p className="text-xs text-ink-2">{role.badge}</p>
          </div>
          <div className="my-1 h-px bg-hairline" />
          {role.key === "student" && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                router.push("/dashboard/student/settings");
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink hover:bg-fill-2"
            >
              <Settings aria-hidden className="h-4 w-4" strokeWidth={1.75} /> Settings & visibility
            </button>
          )}
          <div className="px-3 py-2">
            <p className="mb-2 text-xs font-medium text-ink-2">Appearance</p>
            <ThemeSegmented className="w-full" />
          </div>
          <div className="my-1 h-px bg-hairline" />
          <button
            type="button"
            onClick={signOut}
            disabled={busy}
            className={cn("flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-danger-ink hover:bg-danger-soft disabled:opacity-50")}
          >
            <LogOut aria-hidden className="h-4 w-4" strokeWidth={1.75} /> {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
