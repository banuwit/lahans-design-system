import { MONTH_LABELS } from "./payroll-options";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("id-ID");
const date = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatRupiah = (value: number) => rupiah.format(value);
export const formatNumber = (value: number) => number.format(value);

/** Rupiah ringkas untuk kartu ringkasan, mis. "Rp 120,2 jt". */
export function formatRupiahShort(value: number) {
  if (Math.abs(value) >= 1e9) return `Rp ${(value / 1e9).toFixed(2).replace(".", ",")} M`;
  if (Math.abs(value) >= 1e6) return `Rp ${(value / 1e6).toFixed(1).replace(".", ",")} jt`;
  return formatRupiah(value);
}

/** `yyyy-MM-dd` → "02 Dec 2026". */
export const formatDate = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));

export const formatPeriod = (start: string, end: string) =>
  `${formatDate(start)} – ${formatDate(end)}`;

/** `202612` → "December 2026". */
export const periodLabel = (id: string) =>
  `${MONTH_LABELS[Number(id.slice(4)) - 1]} ${id.slice(0, 4)}`;

/** Teks bebas ("Rp 1.250.000") → angka bulat. */
export const parseAmount = (text: string) => Number(text.replace(/\D/g, "")) || 0;
