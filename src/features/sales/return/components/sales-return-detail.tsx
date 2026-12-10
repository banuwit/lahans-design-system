import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import type { SalesReturn } from "../types/sales-return";
import {
  approvalLabels,
  approvalTones,
  formatReturnAmount,
  formatReturnDate,
  statusLabels,
  statusTones,
} from "../utils/sales-return-format";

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

/** Ringkasan satu sales return; dipakai di dialog View dan halaman Print. */
export function SalesReturnDetail({
  salesReturn,
}: {
  salesReturn: SalesReturn;
}) {
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
      <DetailItem label="Number">
        <span className="font-semibold tabular-nums">{salesReturn.number}</span>
      </DetailItem>
      <DetailItem label="Return Date">
        {formatReturnDate(salesReturn.returnDate)}
      </DetailItem>
      <DetailItem label="Branch">
        {salesReturn.branch}
        <span className="block text-xs text-muted-foreground">
          {salesReturn.region}
        </span>
      </DetailItem>
      <DetailItem label="Customer">
        {salesReturn.customer.name}
        <span className="block text-xs text-muted-foreground tabular-nums">
          {salesReturn.customer.code}
        </span>
      </DetailItem>
      <DetailItem label="Status">
        <StatusBadge tone={statusTones[salesReturn.status]}>
          {statusLabels[salesReturn.status]}
        </StatusBadge>
      </DetailItem>
      <DetailItem label="Approval">
        <StatusBadge tone={approvalTones[salesReturn.approval]}>
          {approvalLabels[salesReturn.approval]}
        </StatusBadge>
      </DetailItem>
      <DetailItem label="Return Amount">
        <span className="text-base font-semibold tabular-nums">
          {formatReturnAmount(salesReturn.returnAmount)}
        </span>
      </DetailItem>
    </dl>
  );
}
