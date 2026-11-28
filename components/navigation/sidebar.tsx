"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { isActive, roleFromPath } from "./nav-config";

export function Sidebar() {
  const pathname = usePathname();
  const role = roleFromPath(pathname);

  return (
    <aside className="glass sticky top-0 hidden h-svh w-[264px] shrink-0 flex-col border-0 border-r-[0.5px] border-hairline lg:flex">
      <div className="px-5 pb-4 pt-5">
        <Link href="/" aria-label={`${SITE.name} home`} className="rounded-lg">
          <Wordmark compact />
        </Link>
      </div>

      <div className="mx-3 rounded-xl bg-fill px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">{role.badge}</p>
        <p className="mt-1 truncate text-sm font-semibold text-ink">{SITE.department}</p>
        <p className="truncate text-xs text-ink-2">{SITE.campusName}</p>
      </div>

      <nav aria-label={`${role.label} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {role.nav.map((item) => {
          const active = isActive(pathname, item, role);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                active ? "bg-action/10 text-link" : "text-ink-2 hover:bg-fill-2 hover:text-ink"
              )}
            >
              <Icon aria-hidden className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-fill px-4 py-3">
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-success" />
          <p className="text-xs font-medium text-ink">{SITE.pilotLabel}</p>
        </div>
      </div>
    </aside>
  );
}
