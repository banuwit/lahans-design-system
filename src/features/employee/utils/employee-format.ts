import { format } from "date-fns";

const toDate = (value: string) =>
  new Date(value.length === 10 ? `${value}T00:00:00Z` : value);

const longFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Format tanggal ISO (`yyyy-MM-dd` atau datetime) untuk tampilan, mis. "11 Maret 2019". */
export function formatEmployeeDate(value: string) {
  const date = toDate(value);
  return Number.isNaN(date.getTime()) ? "—" : longFormatter.format(date);
}

/** Short form for tables, e.g. "11 Mar 2019" (date-fns, so September is "Sep", not "Sept"). */
export function formatEmployeeDateShort(value: string) {
  // Local midnight: date-fns formats in local time, so a UTC date could show the day before.
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, "dd MMM yyyy");
}

/** Masa kerja dari tanggal bergabung sampai `now`, mis. "8 thn" atau "5 bln". */
export function formatTenure(joinDate: string, now: Date) {
  const start = toDate(joinDate);
  if (Number.isNaN(start.getTime()) || start > now) return "—";
  const months =
    (now.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - start.getUTCMonth()) -
    (now.getUTCDate() < start.getUTCDate() ? 1 : 0);
  if (months < 1) return "< 1 mo";
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "yr" : "yrs"}`;
}

/** Inisial nama untuk avatar, mis. "Andi Wijaya" → "AW". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((word) => word?.[0] ?? "")
    .join("")
    .toUpperCase();
}
