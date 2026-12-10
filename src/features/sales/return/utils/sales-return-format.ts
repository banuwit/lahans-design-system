import type { BadgeTone } from "@/components/status-badge";
import type {
  SalesReturnApproval,
  SalesReturnStatus,
} from "../types/sales-return";

const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Rp 97.800 */
export const formatReturnAmount = (value: number) =>
  currencyFormat.format(value);

/** 09 December 2026 */
export const formatReturnDate = (isoDate: string) =>
  dateFormat.format(new Date(`${isoDate}T00:00:00Z`));

export const statusLabels: Record<SalesReturnStatus, string> = {
  draft: "Draft",
  returned: "Returned",
  cancelled: "Cancelled",
};

export const statusTones: Record<SalesReturnStatus, BadgeTone> = {
  draft: "slate",
  returned: "emerald",
  cancelled: "rose",
};

export const approvalLabels: Record<SalesReturnApproval, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const approvalTones: Record<SalesReturnApproval, BadgeTone> = {
  pending: "amber",
  approved: "emerald",
  rejected: "rose",
};
