"use client";

import { formatDate } from "@/lib/format";
import * as React from "react";
import { useLoad } from "@/lib/hooks";
import Link from "next/link";
import { attempt } from "@/lib/attempt";
import { Button } from "@/components/ui/button";
import { getAllNotificationsAction, markNotificationsReadAction, type NotificationItem } from "@/lib/notifications/actions";

export default function NotificationsPage() {
  const [items, setItems] = React.useState<NotificationItem[] | null>(null);
  const [unreadOnly, setUnreadOnly] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(() => getAllNotificationsAction().then(setItems), []);
  useLoad(load);

  const markAll = async () => {
    const result = await attempt(() => markNotificationsReadAction());
    setError(result.success ? null : result.error ?? "Could not mark your notifications as read.");
    if (result.success) load();
  };

  const unread = items?.filter((n) => !n.read_at).length ?? 0;
  const shown = items?.filter((n) => !unreadOnly || !n.read_at) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <h1 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Notifications</h1>
        <div className="flex items-center gap-3">
          <label className="flex min-h-[24px] items-center gap-2 text-xs text-ink">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />
            Unread only
          </label>
          <Button size="sm" variant="secondary" disabled={!unread} onClick={markAll}>
            Mark all read
          </Button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-ink">{error}</p>}
      {items === null && <p className="text-sm text-ink-2">Loading…</p>}
      {items !== null && shown.length === 0 && <p className="text-sm text-ink-2">Nothing to show.</p>}
      <ul className="divide-y divide-hairline">
        {shown.map((n) => (
          <li key={n.id} className="py-3">
            <Link href={n.href} className="block text-sm text-ink hover:underline">
              <span className={n.read_at ? "" : "font-semibold"}>{n.message}</span>
              <span className="block text-xs text-ink-2">{formatDate(n.created_at)}{n.read_at ? "" : " · unread"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
