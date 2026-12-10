/** `yyyy-MM-dd` → Date lokal tengah malam (sama dengan modul Attendance dan Leave). */
export const toDate = (iso: string) => new Date(`${iso}T00:00:00`);

const pad = (value: number) => String(value).padStart(2, "0");

/** `("2026-12-10", -1)` → "2026-12-09". */
export function shiftDate(iso: string, days: number) {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole days from `fromIso` to `toIso`. */
export const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((toDate(toIso).getTime() - toDate(fromIso).getTime()) / 86_400_000);

/** `0.903` → "90%". */
export const formatPercent = (ratio: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: digits }).format(ratio);

const weekdayDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/** "Thu 10". */
export const formatWeekdayDay = (iso: string) => weekdayDay.format(toDate(iso));

/** "Thursday 10 December 2026". */
export const formatLongDate = (iso: string) => longDate.format(toDate(iso));

/** "10 Dec". */
export const formatShortDate = (iso: string) => shortDate.format(toDate(iso));

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
