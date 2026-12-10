import type { BadgeTone } from "@/components/status-badge";
import type { SalesInvoice, SalesInvoiceStatus } from "../types/sales-invoice";

const amountFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatAmount = (value: number) => amountFormat.format(value);

export const formatInvoiceDate = (isoDate: string) =>
  dateFormat.format(new Date(`${isoDate}T00:00:00Z`));

export const outstandingOf = (row: SalesInvoice) =>
  Math.max(row.totalAmount - row.totalReceipt, 0);

export function statusOf(row: SalesInvoice): SalesInvoiceStatus {
  if (row.totalReceipt <= 0) return "unpaid";
  return outstandingOf(row) > 0 ? "partial" : "paid";
}

export const statusLabels: Record<SalesInvoiceStatus, string> = {
  unpaid: "Belum Lunas",
  partial: "Lunas Sebagian",
  paid: "Lunas",
};

export const statusTextClasses: Record<SalesInvoiceStatus, string> = {
  unpaid: "text-destructive",
  partial: "text-amber-700 dark:text-amber-400",
  paid: "text-emerald-700 dark:text-emerald-400",
};

export const statusTones: Record<SalesInvoiceStatus, BadgeTone> = {
  unpaid: "rose",
  partial: "amber",
  paid: "emerald",
};
