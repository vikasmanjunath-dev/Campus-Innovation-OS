"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ButtonLink, Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SITE } from "@/lib/site";
import { NAV_LINKS } from "@/lib/landing-content";
import { cn } from "@/lib/utils";

const LINKS = NAV_LINKS;

/** 52px sticky glass bar. Gains a hairline after 8px of scroll; collapses to a sheet on phones. */
export function MarketingNav({ dark = false, anchorBase = "/" }: { dark?: boolean; anchorBase?: string }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header
        className={cn(
          dark && "dark text-ink !bg-[rgba(6,8,14,0.94)]",
          "glass sticky top-0 z-40 h-[52px] w-full border-0 transition-shadow duration-200",
          scrolled ? "shadow-[0_0.5px_0_var(--hairline)]" : "shadow-none"
        )}
      >
        <div className="mx-auto grid h-full max-w-container grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] xl:px-0">
          <Link href="/" aria-label={`${SITE.name} home`} className="justify-self-start rounded-md">
            <Wordmark compact />
          </Link>
          <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={anchorBase + l.href}
                className="flex min-h-11 items-center rounded-full px-4 text-sm text-ink-2 transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center justify-self-end gap-1">
            <ThemeToggle className="hidden sm:flex" />
            <ButtonLink href="/login" variant="tertiary" size="sm" chevron={false} className="hidden sm:inline-flex">
              Sign in
            </ButtonLink>
            <ButtonLink href="/signup" size="sm" className="hidden min-h-11 px-5 sm:inline-flex">
              Create profile
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-fill-2 lg:hidden"
            >
              <Menu aria-hidden className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <Modal open={open} onClose={() => setOpen(false)} title="Menu" size="sm">
        <nav aria-label="Menu" className="space-y-1">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={anchorBase + l.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-lg px-3 text-lg font-medium text-ink hover:bg-fill-2"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="mt-6 space-y-3">
          <ButtonLink href="/signup" block>
            Create profile
          </ButtonLink>
          <ButtonLink href="/login" variant="secondary" block>
            Sign in
          </ButtonLink>
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm text-ink-2">Appearance</span>
            <ThemeToggle />
          </div>
        </div>
      </Modal>
    </>
  );
}
