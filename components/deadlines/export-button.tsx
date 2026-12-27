"use client";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { toCalendar } from "@/lib/deadlines/ics";
import type { Deadline } from "@/lib/deadlines/types";

/** Saves what is on screen as a calendar file. */
export function ExportCalendar({ items }: { items: Deadline[] }) {
  return (
    <Button size="sm" variant="secondary" disabled={items.length === 0}
      onClick={() => downloadText("deadlines.ics", toCalendar(items), "text/calendar;charset=utf-8")}>
      Add to calendar (.ics)
    </Button>
  );
}
