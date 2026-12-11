import type { SalesInvoiceStatus } from "@/features/sales/invoice/types/sales-invoice";

export type { Kpi, KpiDelta } from "@/components/kpi-strip";

/** One day of the month on the pace chart; amounts are cumulative Rupiah. */
export type PacePoint = {
  day: number;
  /** Last month up to this day; missing when last month was shorter. */
  previous?: number;
  /** This month up to this day; missing after the as-of date. */
  current?: number;
  /** Straight-line projection from the as-of date to month end. */
  projected?: number;
};

export type BreakdownRow = {
  label: string;
  value: number;
  count: number;
  /** 0–1 share of the total. */
  share: number;
};

export type AgingBucket = {
  key: "fresh" | "due" | "aged";
  label: string;
  count: number;
  amount: number;
};

/** An unpaid invoice, for the unpaid list. */
export type OpenInvoice = {
  id: string;
  customer: string;
  /** Age in days. */
  aging: number;
  outstanding: number;
};

export type CreditRow = {
  code: string;
  name: string;
  outstanding: number;
  limit: number;
  /** Outstanding divided by limit; above 1 means over the limit. */
  utilization: number;
};

export type CustomerRow = {
  code: string;
  name: string;
  segment: string;
  branch: string;
  salesperson: string;
  invoiced: number;
  outstanding: number;
  status: SalesInvoiceStatus;
  /** Age in days of the oldest unpaid invoice; 0 when fully paid. */
  oldestOpenDays: number;
};
