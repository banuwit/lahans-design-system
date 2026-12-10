import type { Customer } from "../types/customer";

const amountFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatAmount = (value: number) => amountFormat.format(value);

/** Terima ISO date (`2026-01-31`) atau datetime. */
export const formatCustomerDate = (iso: string) =>
  dateFormat.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));

export type CreditStatus = "no-limit" | "within" | "over";

export const creditLabels: Record<CreditStatus, string> = {
  "no-limit": "Tanpa limit",
  within: "Dalam limit",
  over: "Melebihi limit",
};

export const creditOptions = Object.entries(creditLabels).map(([value, label]) => ({
  value,
  label,
}));

export function creditOf(row: Customer): CreditStatus {
  if (row.limitAmount <= 0) return "no-limit";
  return row.outstanding > row.limitAmount ? "over" : "within";
}
