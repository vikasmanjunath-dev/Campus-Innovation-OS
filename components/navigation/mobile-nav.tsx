"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { isActive, roleFromPath } from "./nav-config";

/**
 * Thumb-reachable bottom tab bar for phones/tablets (<1024px).
 * Up to 4 role destinations + a "Menu" button that opens the menu sheet.
 */
export function MobileNav({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const role = roleFromPath(pathname);
  const items = role.nav.length > 4 ? role.nav.slice(0, 4) : role.nav;

  return (
    <nav
      aria-label="Primary"
      className="glass pb-safe fixed inset-x-0 bottom-0 z-40 border-0 border-t-[0.5px] border-hairline lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-stretch justify-around px-2 pt-1.5">
        {items.map((item) => {
          const active = isActive(pathname, item, role);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-medium transition-colors",
                  active ? "text-link" : "text-ink-2"
                )}
              >
                <Icon aria-hidden className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.75} />
                <span className="max-w-full truncate">{item.short}</span>
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button
            type="button"
            onClick={onMenu}
            className="flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-medium text-ink-2"
          >
            <MoreHorizontal aria-hidden className="h-[22px] w-[22px]" strokeWidth={1.75} />
            <span>Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
