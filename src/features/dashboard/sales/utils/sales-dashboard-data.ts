import type {
  SalesInvoice,
  SalesInvoiceStatus,
} from "@/features/sales/invoice/types/sales-invoice";
import { outstandingOf, statusOf } from "@/features/sales/invoice/utils/sales-invoice-format";
import type { SalesReturn } from "@/features/sales/return/types/sales-return";

import type {
  AgingBucket,
  BreakdownRow,
  CreditRow,
  CustomerRow,
  PacePoint,
} from "../types/sales-dashboard";

const MILLION = 1_000_000;

const sum = <T>(items: readonly T[], valueOf: (item: T) => number) =>
  items.reduce((total, item) => total + valueOf(item), 0);

/** Invoice bulan berjalan sampai tanggal acuan (`yyyy-MM-dd`). */
export function invoicesToDate(invoices: readonly SalesInvoice[], asOf: string) {
  const month = asOf.slice(0, 7);
  return invoices.filter(
    (invoice) => invoice.transDate.startsWith(month) && invoice.transDate <= asOf,
  );
}

/**
 * Laju penjualan bulan berjalan terhadap bulan lalu dan target: seri kumulatif
 * per tanggal, proyeksi akhir bulan dengan laju rata-rata saat ini, dan laju
 * harian yang masih dibutuhkan untuk mencapai target.
 */
export function salesPace(
  invoices: readonly SalesInvoice[],
  previousDailyMillions: readonly number[],
  asOf: string,
  target: number,
) {
  const asOfDay = Number(asOf.slice(8, 10));
  const daysInMonth = new Date(
    Date.UTC(Number(asOf.slice(0, 4)), Number(asOf.slice(5, 7)), 0),
  ).getUTCDate();

  const daily = Array.from({ length: asOfDay }, () => 0);
  for (const invoice of invoices) {
    const index = Number(invoice.transDate.slice(8, 10)) - 1;
    daily[index] = (daily[index] ?? 0) + invoice.totalAmount;
  }
  let running = 0;
  const current = daily.map((value) => (running += value));
  let previousRunning = 0;
  const previous = previousDailyMillions.map((value) => (previousRunning += value * MILLION));

  const monthToDate = current.at(-1) ?? 0;
  const previousToDate = previous[asOfDay - 1] ?? 0;
  const averageDaily = monthToDate / asOfDay;
  const daysLeft = daysInMonth - asOfDay;

  const series: PacePoint[] = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    return {
      day,
      previous: previous[index],
      current: current[index],
      projected: day >= asOfDay ? averageDaily * day : undefined,
    };
  });

  return {
    series,
    asOfDay,
    daysLeft,
    monthToDate,
    previousToDate,
    growth: previousToDate ? monthToDate / previousToDate - 1 : 0,
    averageDaily,
    projected: averageDaily * daysInMonth,
    target,
    targetProgress: target ? monthToDate / target : 0,
    requiredDaily: daysLeft ? Math.max(target - monthToDate, 0) / daysLeft : 0,
  };
}

/** Total per kelompok, terbesar dulu, dengan jumlah dokumen dan porsinya. */
export function breakdown<T>(
  items: readonly T[],
  labelOf: (item: T) => string,
  valueOf: (item: T) => number,
): BreakdownRow[] {
  const groups = new Map<string, { value: number; count: number }>();
  for (const item of items) {
    const label = labelOf(item);
    const group = groups.get(label) ?? { value: 0, count: 0 };
    group.value += valueOf(item);
    group.count += 1;
    groups.set(label, group);
  }
  const total = sum([...groups.values()], (group) => group.value);
  return [...groups]
    .map(([label, group]) => ({ label, ...group, share: total ? group.value / total : 0 }))
    .sort((a, b) => b.value - a.value);
}

/** Batas atas umur (hari) tiap kelompok; selaras dengan "unpaid after 7 days" di Main. */
const agingBuckets = [
  { key: "fresh", label: "0–3 days", max: 3 },
  { key: "due", label: "4–7 days", max: 7 },
  { key: "aged", label: "Over 7 days", max: Infinity },
] as const;

/** Piutang: tertagih vs belum, umur piutang, dan jumlah invoice per status. */
export function receivablesOverview(invoices: readonly SalesInvoice[]) {
  const invoiced = sum(invoices, (invoice) => invoice.totalAmount);
  const outstanding = sum(invoices, outstandingOf);
  const open = invoices.filter((invoice) => outstandingOf(invoice) > 0);

  let min = -Infinity;
  const buckets: AgingBucket[] = agingBuckets.map((bucket) => {
    const from = min;
    min = bucket.max;
    const rows = open.filter((invoice) => invoice.aging > from && invoice.aging <= bucket.max);
    return {
      key: bucket.key,
      label: bucket.label,
      count: rows.length,
      amount: sum(rows, outstandingOf),
    };
  });

  const statuses: Record<SalesInvoiceStatus, number> = { unpaid: 0, partial: 0, paid: 0 };
  for (const invoice of invoices) statuses[statusOf(invoice)] += 1;

  return {
    invoiced,
    outstanding,
    collected: invoiced - outstanding,
    collectionRate: invoiced ? (invoiced - outstanding) / invoiced : 0,
    openCount: open.length,
    buckets,
    statuses,
    unpaid: [...open]
      .sort((a, b) => b.aging - a.aging || outstandingOf(b) - outstandingOf(a))
      .map((invoice) => ({
        id: invoice.id,
        customer: invoice.customer.name,
        aging: invoice.aging,
        outstanding: outstandingOf(invoice),
      })),
  };
}

/** Pemakaian limit kredit per customer yang masih punya piutang, tertinggi dulu. */
export function creditWatch(invoices: readonly SalesInvoice[]) {
  const byCustomer = new Map<string, Omit<CreditRow, "utilization">>();
  for (const invoice of invoices) {
    const outstanding = outstandingOf(invoice);
    if (outstanding <= 0) continue;
    const row = byCustomer.get(invoice.customer.code) ?? {
      code: invoice.customer.code,
      name: invoice.customer.name,
      outstanding: 0,
      limit: 0,
    };
    row.outstanding += outstanding;
    row.limit = Math.max(row.limit, invoice.limitAmount);
    byCustomer.set(row.code, row);
  }
  const all = [...byCustomer.values()];
  const rows: CreditRow[] = all
    .filter((row) => row.limit > 0)
    .map((row) => ({ ...row, utilization: row.outstanding / row.limit }))
    .sort((a, b) => b.utilization - a.utilization);
  const unlimited = all.filter((row) => row.limit === 0);
  return {
    rows,
    overLimit: rows.filter((row) => row.utilization > 1),
    nearLimit: rows.filter((row) => row.utilization >= 0.8 && row.utilization <= 1),
    unlimitedCount: unlimited.length,
    unlimitedAmount: sum(unlimited, (row) => row.outstanding),
  };
}

/** Customer dengan penjualan terbesar bulan ini beserta sisa piutangnya. */
export function topCustomers(invoices: readonly SalesInvoice[], limit: number): CustomerRow[] {
  const byCustomer = new Map<string, CustomerRow & { received: number }>();
  for (const invoice of invoices) {
    const outstanding = outstandingOf(invoice);
    const row = byCustomer.get(invoice.customer.code) ?? {
      code: invoice.customer.code,
      name: invoice.customer.name,
      segment: invoice.customer.segment,
      branch: invoice.branch,
      salesperson: invoice.employee.name,
      invoiced: 0,
      outstanding: 0,
      received: 0,
      status: "unpaid" as const,
      oldestOpenDays: 0,
    };
    row.invoiced += invoice.totalAmount;
    row.outstanding += outstanding;
    row.received += invoice.totalReceipt;
    if (outstanding > 0) row.oldestOpenDays = Math.max(row.oldestOpenDays, invoice.aging);
    byCustomer.set(row.code, row);
  }
  return [...byCustomer.values()]
    .sort((a, b) => b.invoiced - a.invoiced)
    .slice(0, limit)
    .map(({ received, ...row }) => ({
      ...row,
      status: row.outstanding <= 0 ? "paid" : received > 0 ? "partial" : "unpaid",
    }));
}

/** Seberapa besar penjualan bergantung pada `top` invoice terbesar. */
export function salesConcentration(
  invoices: readonly SalesInvoice[],
  monthToDate: number,
  asOfDay: number,
  top = 2,
) {
  const largest = [...invoices].sort((a, b) => b.totalAmount - a.totalAmount).slice(0, top);
  const amount = sum(largest, (invoice) => invoice.totalAmount);
  return {
    invoices: largest,
    share: monthToDate ? amount / monthToDate : 0,
    averageDailyWithout: (monthToDate - amount) / asOfDay,
  };
}

/** Retur bulan berjalan: nilai disetujui, rasio terhadap penjualan, dan sebarannya. */
export function returnsOverview(
  returns: readonly SalesReturn[],
  asOf: string,
  salesMonthToDate: number,
) {
  const month = asOf.slice(0, 7);
  const inMonth = returns.filter(
    (item) => item.returnDate.startsWith(month) && item.returnDate <= asOf,
  );
  const approved = inMonth.filter((item) => item.approval === "approved");
  const approvedAmount = sum(approved, (item) => item.returnAmount);
  return {
    approvedAmount,
    approvedCount: approved.length,
    pending: inMonth.filter((item) => item.approval === "pending"),
    rejectedCount: inMonth.filter((item) => item.approval === "rejected").length,
    rate: salesMonthToDate ? approvedAmount / salesMonthToDate : 0,
    byBranch: breakdown(approved, (item) => item.branch, (item) => item.returnAmount),
    byRegion: breakdown(approved, (item) => item.region, (item) => item.returnAmount),
  };
}
