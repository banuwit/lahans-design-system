const rupiahCompact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const rupiahFull = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** "Rp 908,8 jt", "Rp 2,8 M". */
export const formatRupiahCompact = (value: number) => `Rp ${rupiahCompact.format(value)}`;

/** "Rp 296.800". */
export const formatRupiah = (value: number) => `Rp ${rupiahFull.format(value)}`;

/** `0.325` → "33%"; pass `digits` for small ratios, e.g. `formatPercent(0.00075, 2)`. */
export const formatPercent = (ratio: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: digits }).format(ratio);

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

/** "9 December 2026". */
export const formatLongDate = (iso: string) => longDate.format(toDate(iso));

/** Month name of `iso`, shifted by `offset` months: `("2026-12-09", -1)` → "November". */
export function formatMonthName(iso: string, offset = 0) {
  const date = toDate(`${iso.slice(0, 7)}-01`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return monthName.format(date);
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
