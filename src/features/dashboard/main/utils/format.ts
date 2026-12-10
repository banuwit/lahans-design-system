const rupiahCompact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const rupiahFull = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

/** "Rp 908,8 jt", "Rp 2,8 M". */
export const formatRupiahCompact = (value: number) => `Rp ${rupiahCompact.format(value)}`;

/** "Rp 296.800". */
export const formatRupiah = (value: number) => `Rp ${rupiahFull.format(value)}`;

export const formatPercent = (ratio: number) => percent.format(ratio);

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayNumber = new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/** "Wednesday 9 December 2026". */
export const formatLongDate = (iso: string) => longDate.format(toDate(iso));

export const formatDayNumber = (iso: string) => dayNumber.format(toDate(iso));

export const formatMonthShort = (iso: string) => monthShort.format(toDate(iso));

/** Whole days from `fromIso` to `toIso`. */
export const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((toDate(toIso).getTime() - toDate(fromIso).getTime()) / 86_400_000);
