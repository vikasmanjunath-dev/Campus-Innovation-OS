"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Wordmark, LogoMark } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { openCommandPalette } from "@/components/command/command-palette-host";
import { isDemoMode, SITE } from "@/lib/site";
import { currentTitle, roleFromPath } from "./nav-config";
import { NotificationBell } from "./notification-bell";
import { RoleSwitcher } from "./role-switcher";
import { UserMenu } from "./user-menu";
import { useCurrentUser } from "./use-current-user";

/** 52px sticky glass bar; the hairline appears once the page has scrolled 8px. */
export function Topbar() {
  const pathname = usePathname();
  const role = roleFromPath(pathname);
  const user = useCurrentUser(role);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={
        "glass sticky top-0 z-30 flex h-[52px] w-full items-center justify-between gap-3 border-0 px-4 transition-[box-shadow] duration-200 sm:px-6 " +
        (scrolled ? "shadow-[0_0.5px_0_var(--hairline)]" : "shadow-none")
      }
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/" aria-label={`${SITE.name} home`} className="lg:hidden">
          <LogoMark size={28} />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-tight tracking-[-0.016em] text-ink">{currentTitle(pathname, role)}</p>
          <p className="hidden truncate text-xs leading-tight text-ink-2 sm:block">
            {SITE.department}
            <span aria-hidden> · </span>
            {isDemoMode ? <span>Demo data</span> : <span>Live workspace</span>}
          </p>
        </div>
        {isDemoMode && (
          <Badge variant="pending" className="hidden md:inline-flex">
            Demo mode
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        {isDemoMode && <RoleSwitcher role={role} className="hidden lg:inline-flex" />}
        <button
          type="button"
          onClick={openCommandPalette}
          aria-label="Search ⌘K"
          className="flex h-11 items-center gap-2 rounded-full px-3 text-sm text-ink-2 transition-colors hover:bg-fill-2 hover:text-ink"
        >
          <Search aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span className="hidden xl:inline">Search</span>
          <kbd className="hidden rounded-md bg-fill-2 px-1.5 py-0.5 text-xs font-medium text-ink xl:inline">⌘K</kbd>
        </button>
        <NotificationBell />
        <ThemeToggle className="hidden sm:flex" />
        <UserMenu name={user.name} role={role} />
      </div>
    </header>
  );
}
