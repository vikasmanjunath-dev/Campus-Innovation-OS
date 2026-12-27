"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Search } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { ThemeSegmented } from "@/components/theme/theme-toggle";
import { openCommandPalette } from "@/components/command/command-palette-host";
import { signOutAction } from "@/lib/auth/actions";
import { isDemoMode, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { isActive, roleFromPath, ROLES } from "./nav-config";
import { RoleSwitcher } from "./role-switcher";
import { clearDrafts } from "@/lib/project/draft";

/** Phone menu: every destination, role preview (demo), theme, sign out. */
export function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const role = roleFromPath(pathname);
  const [busy, setBusy] = React.useState(false);

  // Close when the route changes.
  React.useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const signOut = async () => {
    setBusy(true);
    try {
      await signOutAction();
      clearDrafts();
    } finally {
      router.push("/login");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Menu" description={`${SITE.department} · ${SITE.campusName}`}>
      <div className="space-y-6">
        <Button variant="secondary" block onClick={() => { onClose(); openCommandPalette(); }}>
          <Search aria-hidden className="h-4 w-4" strokeWidth={1.75} /> Search projects, people, actions
        </Button>

        <nav aria-label={`${role.label} destinations`}>
          <ul className="space-y-1">
            {role.nav.map((item) => {
              const active = isActive(pathname, item, role);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-lg px-3 text-base font-medium",
                      active ? "bg-action/10 text-link" : "text-ink hover:bg-fill-2"
                    )}
                  >
                    <Icon aria-hidden className="h-5 w-5" strokeWidth={1.75} /> {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {isDemoMode && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">Preview as</p>
            <div className="grid grid-cols-2 gap-2 sm:hidden">
              {ROLES.map((r) => (
                <Link
                  key={r.key}
                  href={r.home}
                  aria-current={r.key === role.key ? "true" : undefined}
                  className={cn(
                    "flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium",
                    r.key === role.key ? "bg-inverse text-on-inverse" : "bg-fill-2 text-ink"
                  )}
                >
                  <r.icon aria-hidden className="h-4 w-4" strokeWidth={1.75} /> {r.short}
                </Link>
              ))}
            </div>
            <RoleSwitcher role={role} collapse={false} className="hidden w-full sm:inline-flex" />
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">Appearance</p>
          <ThemeSegmented className="w-full" />
        </div>

        <Button variant="destructive" block onClick={signOut} loading={busy}>
          <LogOut aria-hidden className="h-4 w-4" strokeWidth={1.75} /> Sign out
        </Button>
      </div>
    </Modal>
  );
}
