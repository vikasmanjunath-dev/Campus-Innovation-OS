"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { byDay } from "@/lib/deadlines/group";
import { monthGrid, monthLabel, monthOf, shiftMonth } from "@/lib/deadlines/dates";
import { formatDate } from "@/lib/format";
import type { Deadline } from "@/lib/deadlines/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** A month table; each day names its milestones for screen readers and on hover. */
export function DeadlineCalendar({ items, today }: { items: Deadline[]; today: string }) {
  const [month, setMonth] = React.useState(() => monthOf(today));
  const days = byDay(items);
  return (
    <section aria-label="Calendar" className="rounded-xl border border-hairline bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="ghost" aria-label="Previous month" onClick={() => setMonth((m) => shiftMonth(m, -1))}>‹</Button>
        <h2 aria-live="polite" className="text-sm font-semibold text-ink">{monthLabel(month)}</h2>
        <Button size="sm" variant="ghost" aria-label="Next month" onClick={() => setMonth((m) => shiftMonth(m, 1))}>›</Button>
      </div>
      <table className="mt-2 w-full table-fixed text-center text-xs text-ink">
        <thead>
          <tr>{WEEKDAYS.map((d) => <th key={d} scope="col" className="py-1 font-medium text-ink-2">{d}</th>)}</tr>
        </thead>
        <tbody>
          {monthGrid(month).map((week, i) => (
            <tr key={i}>
              {week.map((day, j) => {
                const due = day ? days.get(day) : undefined;
                const names = due?.map((d) => d.title).join(", ");
                return (
                  <td key={day ?? j} aria-current={day === today ? "date" : undefined} title={names}
                    className={`h-11 align-top ${day === today ? "rounded-lg bg-fill-2 font-bold" : ""}`}>
                    {day && <span>{Number(day.slice(8))}</span>}
                    {due && (
                      <span className="block font-semibold">
                        <span aria-hidden>• {due.length}</span>
                        <span className="sr-only">{`${due.length} due on ${formatDate(day)}: ${names}`}</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
