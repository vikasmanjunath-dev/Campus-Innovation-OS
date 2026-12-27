import { addDays, isDay } from "./dates";
import type { Deadline } from "./types";

/** Escapes a TEXT value. Backslash goes first, and line breaks cannot start a new property. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
}
