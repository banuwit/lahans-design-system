import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import type { SalesInvoice } from "../types/sales-invoice";
import {
  formatAmount,
  formatInvoiceDate,
  outstandingOf,
  statusLabels,
  statusOf,
  statusTones,
} from "../utils/sales-invoice-format";

function DetailItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** Ringkasan satu sales invoice; dipakai di dialog View dan halaman Print. */
export function SalesInvoiceDetail({
  salesInvoice,
}: {
  salesInvoice: SalesInvoice;
}) {
  const status = statusOf(salesInvoice);
  const outstanding = outstandingOf(salesInvoice);
  const { limitAmount } = salesInvoice;
  const overLimit = limitAmount > 0 && outstanding > limitAmount;
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
      <DetailItem label="Number">
        <span className="font-semibold tabular-nums">{salesInvoice.number}</span>
      </DetailItem>
      <DetailItem label="Trans Date">
        {formatInvoiceDate(salesInvoice.transDate)}
      </DetailItem>
      <DetailItem label="Branch">{salesInvoice.branch}</DetailItem>
      <DetailItem label="Employee">
        {salesInvoice.employee.name}
        <span className="block font-mono text-xs text-muted-foreground">
          {salesInvoice.employee.code}
        </span>
      </DetailItem>
      <DetailItem label="Customer">
        {salesInvoice.customer.name}
        <span className="block text-xs text-muted-foreground tabular-nums">
          {salesInvoice.customer.code} - {salesInvoice.customer.segment}
        </span>
      </DetailItem>
      <DetailItem label="Status">
        <StatusBadge tone={statusTones[status]}>{statusLabels[status]}</StatusBadge>
      </DetailItem>
      <DetailItem label="Total Amount">
        <span className="tabular-nums">{formatAmount(salesInvoice.totalAmount)}</span>
      </DetailItem>
      <DetailItem label="Total Receipt">
        {salesInvoice.totalReceipt > 0 ? (
          <span className="tabular-nums">{formatAmount(salesInvoice.totalReceipt)}</span>
        ) : (
          <span className="text-muted-foreground">No receipts</span>
        )}
      </DetailItem>
      <DetailItem label="Outstanding">
        <span className="text-base font-semibold tabular-nums">
          {formatAmount(outstanding)}
        </span>
      </DetailItem>
      <DetailItem label="Aging">
        <span className="tabular-nums">{salesInvoice.aging} hari</span>
      </DetailItem>
      <DetailItem label="Limit Amount">
        <span className={cn("tabular-nums", overLimit && "font-semibold text-destructive")}>
          {limitAmount > 0 ? formatAmount(limitAmount) : "Tanpa limit"}
        </span>
        {overLimit && (
          <span className="block text-xs text-destructive">Outstanding melebihi limit</span>
        )}
      </DetailItem>
    </dl>
  );
}
