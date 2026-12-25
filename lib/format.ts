/** One date format for the whole app: "9 Dec 2026", in India time, whatever the viewer's browser or server zone. */
const ZONE = "Asia/Kolkata";
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: ZONE });
const time = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: ZONE });

const valid = (v: string | number | Date) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** "9 Dec 2026", or an empty string for a missing or invalid date. */
export function formatDate(v: string | number | Date | null | undefined): string {
  const d = v == null ? null : valid(v);
  return d ? day.format(d) : "";
}

/** "10:30 am" in India time, or an empty string. */
export function formatTime(v: string | number | Date | null | undefined): string {
  const d = v == null ? null : valid(v);
  return d ? time.format(d) : "";
}

const iso = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE });

/** "2026-12-09", the calendar day in India: for CSV cells and comparisons with date-only columns. */
export function isoDay(v: string | number | Date | null | undefined): string {
  const d = v == null ? null : valid(v);
  return d ? iso.format(d) : "";
}

/** "AY 2026-27" for the academic year that `now` falls in. Years begin on 1 July, India time. */
export function academicYearLabel(now: Date = new Date()): string {
  const [year, month] = isoDay(now).split("-").map(Number);
  const start = (month ?? 1) >= 7 ? year! : year! - 1;
  return `AY ${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}
