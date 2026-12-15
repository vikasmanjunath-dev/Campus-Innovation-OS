"use client";

import { formatDate } from "@/lib/format";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { getNotificationsAction, markNotificationsReadAction, type NotificationItem } from "@/lib/notifications/actions";

/** Unread count and the latest notices; opening the panel marks them read. Refreshes on navigation. */
export function NotificationBell() {
  const pathname = usePathname();
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read_at).length;

  const [shownOn, setShownOn] = React.useState(pathname);
  if (shownOn !== pathname) {
    setShownOn(pathname);
    setOpen(false);
  }

  React.useEffect(() => {
    getNotificationsAction().then(setItems).catch(() => {});
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const toggle = () => {
    if (!open && unread) markNotificationsReadAction();
    if (open) setItems((all) => all.map((n) => ({ ...n, read_at: n.read_at ?? n.created_at })));
    setOpen(!open);
  };

  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative grid h-9 w-9 place-items-center rounded-lg text-ink-2 hover:bg-fill-2"
      >
        <Bell aria-hidden className="h-4 w-4" strokeWidth={1.75} />
        {unread > 0 && <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-action" />}
      </button>
      {open && (
        <div className="absolute right-2 top-12 z-40 max-h-[70vh] w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-hairline bg-surface p-2 shadow-rest sm:right-0 sm:top-11">
          <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-xs font-semibold text-link hover:bg-fill-2">
            See all notifications
          </Link>
          {items.length === 0 && <p className="p-3 text-xs text-ink-2">No notifications yet.</p>}
          {items.map((n) => (
            <Link
              key={n.id}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-xs text-ink hover:bg-fill-2"
            >
              <span className={n.read_at ? "" : "font-semibold"}>{n.message}</span>
              <span className="block text-ink-2">{formatDate(n.created_at)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
