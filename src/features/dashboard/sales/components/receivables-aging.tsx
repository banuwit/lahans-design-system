"use client";

import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SalesInvoiceStatus } from "@/features/sales/invoice/types/sales-invoice";
import { statusLabels, statusTones } from "@/features/sales/invoice/utils/sales-invoice-format";
import { cn } from "@/lib/utils";

import { usePagination } from "../hooks/use-pagination";
import type { AgingBucket, OpenInvoice } from "../types/sales-dashboard";
import { formatPercent, formatRupiahCompact, plural } from "../utils/format";
import { PaginationFooter } from "./pagination-footer";

const pageSize = 3;

const bucketFill: Record<AgingBucket["key"], string> = {
  fresh: "bg-primary/45",
  due: "bg-primary/45",
  aged: "bg-amber-500",
};

const statusOrder: readonly SalesInvoiceStatus[] = ["unpaid", "partial", "paid"];

/** How much of what was invoiced is still unpaid, and how old that debt is. */
export function ReceivablesAging({
  invoiced,
  collected,
  collectionRate,
  buckets,
  unpaid,
}: {
  invoiced: number;
  collected: number;
  collectionRate: number;
  buckets: readonly AgingBucket[];
  unpaid: readonly OpenInvoice[];
}) {
  const { rows, ...pager } = usePagination(unpaid, pageSize);
  const max = Math.max(...buckets.map((bucket) => bucket.amount), 1);

  return (
    <Card className="h-full min-w-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <CardTitle>Receivables</CardTitle>
        <ul className="flex flex-wrap gap-2">
          {statusOrder.map((status) => (
            <li key={status}>
              <StatusBadge tone={statusTones[status]}>{statusLabels[status]}</StatusBadge>
            </li>
          ))}
        </ul>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>
              Collected{" "}
              <span className="font-medium tabular-nums">{formatRupiahCompact(collected)}</span>
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatPercent(collectionRate, 1)} of {formatRupiahCompact(invoiced)}
            </span>
          </div>
          <div
            role="meter"
            aria-label="Collected share of invoiced sales"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(collectionRate * 100)}
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${Math.min(collectionRate, 1) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-xs text-muted-foreground">Outstanding by invoice age</h3>
          <ul className="flex flex-col gap-3">
            {buckets.map((bucket) => (
              <li key={bucket.key} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span>
                    {bucket.label}
                    <span className="ml-2 text-xs text-muted-foreground tabular-nums">
                      {plural(bucket.count, "invoice")}
                    </span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatRupiahCompact(bucket.amount)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", bucketFill[bucket.key])}
                    style={{ width: `${(bucket.amount / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {unpaid.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-xs text-muted-foreground">Unpaid invoices, oldest first</h3>
            <ul className="-my-2 divide-y">
              {rows.map((invoice) => (
                <li key={invoice.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{invoice.customer}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {plural(invoice.aging, "day")},{" "}
                    <span className="text-sm font-medium text-foreground">
                      {formatRupiahCompact(invoice.outstanding)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <PaginationFooter
          first={pager.first}
          shown={rows.length}
          total={pager.total}
          page={pager.page}
          pageCount={pager.pageCount}
          onPageChange={pager.setPage}
        />
      </CardContent>
    </Card>
  );
}
