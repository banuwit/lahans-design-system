import { outstandingOf } from "@/features/sales/invoice/utils/sales-invoice-format";
import type { SalesInvoice } from "@/features/sales/invoice/types/sales-invoice";
import type { SalesReturn } from "@/features/sales/return/types/sales-return";

import type { ActionItem, RankedValue } from "../types/dashboard";
import { formatRupiah } from "./format";

const MILLION = 1_000_000;

/** Penjualan per tanggal (1..asOfDay) bulan berjalan, dari invoice. */
export function dailySales(invoices: readonly SalesInvoice[], asOf: string) {
  const asOfDay = Number(asOf.slice(8, 10));
  const month = asOf.slice(0, 7);
  const days = Array.from({ length: asOfDay }, () => 0);
  for (const invoice of invoices) {
    if (!invoice.transDate.startsWith(month)) continue;
    const day = Number(invoice.transDate.slice(8, 10));
    if (day <= asOfDay) days[day - 1]! += invoice.totalAmount;
  }
  return days;
}

export function cumulative(values: readonly number[]) {
  let sum = 0;
  return values.map((value) => (sum += value));
}

export type SalesPoint = {
  day: number;
  current?: number;
  previous: number;
  currentDaily?: number;
  previousDaily: number;
};

/**
 * Seri chart sales: bulan berjalan (sampai tanggal acuan) dibandingkan bulan
 * lalu, harian dan kumulatif, dalam Rupiah.
 */
export function salesSeries(
  invoices: readonly SalesInvoice[],
  previousDailyMillions: readonly number[],
  asOf: string,
): SalesPoint[] {
  const currentDaily = dailySales(invoices, asOf);
  const currentCumulative = cumulative(currentDaily);
  const previousDaily = previousDailyMillions.map((value) => value * MILLION);
  const previousCumulative = cumulative(previousDaily);
  return previousDaily.map((value, index) => ({
    day: index + 1,
    previous: previousCumulative[index]!,
    previousDaily: value,
    current: currentCumulative[index],
    currentDaily: currentDaily[index],
  }));
}

export function salesSummary(
  invoices: readonly SalesInvoice[],
  previousDailyMillions: readonly number[],
  asOf: string,
  target: number,
) {
  const asOfDay = Number(asOf.slice(8, 10));
  const series = salesSeries(invoices, previousDailyMillions, asOf);
  const monthToDate = series[asOfDay - 1]?.current ?? 0;
  const previousToDate = series[asOfDay - 1]?.previous ?? 0;
  const previousMonth = series.at(-1)?.previous ?? 0;
  const daysInMonth = new Date(
    Date.UTC(Number(asOf.slice(0, 4)), Number(asOf.slice(5, 7)), 0),
  ).getUTCDate();
  const projected = (monthToDate / asOfDay) * daysInMonth;
  return {
    series,
    monthToDate,
    previousToDate,
    previousMonth,
    growth: previousToDate ? monthToDate / previousToDate - 1 : 0,
    projected,
    target,
    targetProgress: monthToDate / target,
  };
}

export type MonthlySalesPoint = {
  month: string;
  /** Bulan yang sudah selesai tahun ini. */
  current?: number;
  previous: number;
  /** Proyeksi bulan berjalan; hanya ada di satu titik. */
  projected?: number;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Tren penjualan bulanan tahun ini dibanding tahun lalu. Bulan yang sudah
 * selesai digambar penuh; bulan berjalan hanya berupa proyeksi sesuai laju
 * harian, supaya tidak tampak seperti penurunan.
 */
export function monthlySalesTrend(
  thisYearMillions: readonly number[],
  previousYearMillions: readonly number[],
  lastFullMonthDailyMillions: readonly number[],
  currentMonthProjection: number,
) {
  const lastFullMonth = lastFullMonthDailyMillions.reduce((sum, value) => sum + value, 0);
  const done = [...thisYearMillions, lastFullMonth].map((value) => value * MILLION);
  const previous = previousYearMillions.map((value) => value * MILLION);
  const points: MonthlySalesPoint[] = previous.map((value, index) => ({
    month: MONTHS[index]!,
    previous: value,
    current: done[index],
    projected: index === done.length ? currentMonthProjection : undefined,
  }));
  const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
  const total = sum(done);
  const previousTotal = sum(previous.slice(0, done.length));
  const previousSameMonth = previous[done.length] ?? 0;
  return {
    points,
    total,
    growth: previousTotal ? total / previousTotal - 1 : 0,
    average: done.length ? total / done.length : 0,
    monthsDone: done.length,
    projectedMonth: MONTHS[done.length] ?? "",
    projectedGrowth: previousSameMonth ? currentMonthProjection / previousSameMonth - 1 : 0,
  };
}

export function receivablesSummary(invoices: readonly SalesInvoice[]) {
  const open = invoices.filter((invoice) => outstandingOf(invoice) > 0);
  const overLimit = open
    .filter((invoice) => invoice.limitAmount > 0 && outstandingOf(invoice) > invoice.limitAmount)
    .map((invoice) => ({ invoice, excess: outstandingOf(invoice) - invoice.limitAmount }));
  const aged = open.filter((invoice) => invoice.aging > 7);
  return {
    open,
    outstanding: open.reduce((sum, invoice) => sum + outstandingOf(invoice), 0),
    overLimit,
    aged,
    agedAmount: aged.reduce((sum, invoice) => sum + outstandingOf(invoice), 0),
  };
}

export function returnsSummary(returns: readonly SalesReturn[], asOf: string) {
  const month = asOf.slice(0, 7);
  const inMonth = returns.filter((item) => item.returnDate.startsWith(month));
  const approved = inMonth.filter((item) => item.approval === "approved");
  return {
    approvedAmount: approved.reduce((sum, item) => sum + item.returnAmount, 0),
    approvedCount: approved.length,
    pending: inMonth.filter((item) => item.approval === "pending"),
  };
}

/** Total penjualan per cabang, terbesar dulu. */
export function salesByBranch(invoices: readonly SalesInvoice[]): RankedValue[] {
  const totals = new Map<string, number>();
  for (const invoice of invoices) {
    totals.set(invoice.branch, (totals.get(invoice.branch) ?? 0) + invoice.totalAmount);
  }
  return [...totals]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/** Antrian tindakan lintas modul, paling mendesak dulu. */
export function buildActionQueue({
  receivables,
  returns,
  absent,
  pendingLeave,
  payrollCutoffInDays,
}: {
  receivables: ReturnType<typeof receivablesSummary>;
  returns: ReturnType<typeof returnsSummary>;
  absent: number;
  pendingLeave: number;
  payrollCutoffInDays: number;
}): ActionItem[] {
  const items: ActionItem[] = [];
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

  for (const { invoice, excess } of receivables.overLimit) {
    items.push({
      id: `limit-${invoice.id}`,
      tone: "danger",
      title: `${invoice.customer.name} is over its credit limit`,
      detail: `${invoice.number} exceeds the limit by ${formatRupiah(excess)}`,
      module: "Sales",
      href: "/sales",
    });
  }
  if (receivables.aged.length > 0) {
    items.push({
      id: "aged-invoices",
      tone: "warning",
      title: `${plural(receivables.aged.length, "invoice")} unpaid after 7 days`,
      detail: `${formatRupiah(receivables.agedAmount)} still to collect`,
      module: "Sales",
      href: "/sales",
    });
  }
  if (absent > 0) {
    items.push({
      id: "absent",
      tone: "warning",
      title: `${plural(absent, "employee")} absent without notice`,
      detail: "Confirm with their supervisors before payroll cut-off",
      module: "Attendance",
      href: "/attendance",
    });
  }
  for (const item of returns.pending) {
    items.push({
      id: `return-${item.id}`,
      tone: "info",
      title: "Sales return awaiting approval",
      detail: `${item.number} from ${item.customer.name}`,
      module: "Sales",
      href: "/sales",
    });
  }
  if (pendingLeave > 0) {
    items.push({
      id: "leave",
      tone: "info",
      title: `${plural(pendingLeave, "leave request")} to review`,
      detail: "Submitted this week",
      module: "Leave",
      href: "/leave",
    });
  }
  items.push({
    id: "payroll",
    tone: "neutral",
    title: `Payroll cut-off in ${plural(payrollCutoffInDays, "day")}`,
    detail: "Lock attendance and overtime before processing",
    module: "Payroll",
    href: "/payroll",
  });
  return items;
}
