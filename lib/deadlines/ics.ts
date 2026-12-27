import { addDays, isDay } from "./dates";
import type { Deadline } from "./types";

/** Escapes a TEXT value. Backslash goes first, and line breaks cannot start a new property. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
}

const bytes = (s: string) => new TextEncoder().encode(s).length;

/** Folds at 75 octets without splitting a character; continuation lines start with a space. */
export function foldLine(line: string): string {
  const out: string[] = [];
  let current = "";
  for (const char of line) {
    if (bytes(current + char) > 75) {
      out.push(current);
      current = " ";
    }
    current += char;
  }
  return [...out, current].join("\r\n");
}

const compact = (day: string) => day.replace(/-/g, "");

/** An all-day event. DTEND is the following day because the end is exclusive. */
export function toEvent(item: Deadline, stamp: Date): string[] {
  return [
    "BEGIN:VEVENT",
    `UID:${item.id}@campus-innovation-os`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${compact(item.due_on)}`,
    `DTEND;VALUE=DATE:${compact(addDays(item.due_on, 1))}`,
    `SUMMARY:${escapeText(item.title)}`,
    `DESCRIPTION:${escapeText(`Project: ${item.project_title}`)}`,
    "END:VEVENT",
  ];
}

/** A complete .ics document. Items with an invalid date are left out. */
export function toCalendar(items: Deadline[], stamp: Date = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Campus Innovation OS//Deadlines//EN",
    "CALSCALE:GREGORIAN",
    ...items.filter((i) => isDay(i.due_on)).flatMap((i) => toEvent(i, stamp)),
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
