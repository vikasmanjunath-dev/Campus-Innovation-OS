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
