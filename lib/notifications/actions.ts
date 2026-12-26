"use server";

import { orThrow } from "@/lib/supabase/or-throw";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export interface NotificationItem {
  id: string;
  message: string;
  href: string;
  read_at: string | null;
  created_at: string;
}

// Demo mode shows two sample notices; reading them lasts until the server restarts.
const g = globalThis as unknown as { __ciosNotices?: NotificationItem[] };
const sample = () =>
  (g.__ciosNotices ??= [
    { id: "n1", message: "AeroMesh: stage request verified", href: "/dashboard/student/projects/mock-project-aeromesh", read_at: null, created_at: "2026-02-01T14:30:00Z" },
    { id: "n2", message: "New application for RF Antenna & Ground Station Telemetry Engineer", href: "/dashboard/student/collaborate", read_at: null, created_at: "2026-02-12T16:00:00Z" },
  ]);

export async function getNotificationsAction(): Promise<NotificationItem[]> {
  if (isDemoMode) return sample();
  // Row security returns only the caller's notices.
  const data = orThrow(await createClient()
    .from("notifications")
    .select("id, message, href, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(20));
  return (data ?? []) as NotificationItem[];
}

export async function markNotificationsReadAction(): Promise<{ success: boolean; error?: string }> {
  const read_at = new Date().toISOString();
  if (isDemoMode) {
    sample().forEach((n) => (n.read_at ??= read_at));
    return { success: true };
  }
  const { error } = await createClient().from("notifications").update({ read_at }).is("read_at", null);
  if (error) {
    console.error("markNotificationsRead:", error.message);
    return { success: false, error: "Could not mark your notifications as read. Try again." };
  }
  return { success: true };
}

/** Up to 100 notices for the notifications page. */
export async function getAllNotificationsAction(): Promise<NotificationItem[]> {
  if (isDemoMode) return sample().map((n) => ({ ...n }));
  const data = orThrow(await createClient()
    .from("notifications")
    .select("id, message, href, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100));
  return (data ?? []) as NotificationItem[];
}
