import type { Item } from "../types/item";

const numberFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatItemDate = (iso: string) => dateFormat.format(new Date(iso));

export const STOCK_STATUSES = ["available", "low", "out"] as const;
export type StockStatus = (typeof STOCK_STATUSES)[number];

export const stockLabels: Record<StockStatus, string> = {
  available: "Tersedia",
  low: "Stok menipis",
  out: "Habis",
};

export const stockTextClasses: Record<StockStatus, string> = {
  available: "text-emerald-700 dark:text-emerald-400",
  low: "text-amber-700 dark:text-amber-400",
  out: "text-destructive",
};

export function stockOf(row: Item): StockStatus {
  if (row.stock <= 0) return "out";
  return row.stock <= row.minStock ? "low" : "available";
}
