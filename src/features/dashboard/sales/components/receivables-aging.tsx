"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { usePagination } from "../hooks/use-pagination";
import type { AgingBucket, OpenInvoice } from "../types/sales-dashboard";
import { formatPercent, formatRupiahCompact, plural } from "../utils/format";
import { PaginationFooter } from "./pagination-footer";
import { RingGauge } from "./ring-gauge";

const pageSize = 3;

/** Warna per umur piutang: hijau masih baru, amber jatuh tempo, merah menua. */
const bucketTone: Record<AgingBucket["key"], { fill: string; chip: string }> = {
  fresh: {
    fill: "bg-emerald-500",
    chip: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  },
  due: {
    fill: "bg-amber-400",
    chip: "bg-amber-400/15 text-amber-700 dark:text-amber-400",
  },
  aged: {
    fill: "bg-rose-500",
    chip: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
  },
};

function bucketOf(days: number): AgingBucket["key"] {
  if (days <= 3) return "fresh";
  if (days <= 7) return "due";
  return "aged";
}

/** Outstanding debt as one aging strip, the collection rate as a ring, and the oldest unpaid invoices. */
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
  const outstanding = buckets.reduce(
    (total, bucket) => total + bucket.amount,
    0,
  );

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Receivables</CardTitle>
        <CardDescription>Unpaid balance by invoice age</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">Outstanding</span>
            <span className="font-heading text-2xl font-semibold tracking-tight tabular-nums">
              {formatRupiahCompact(outstanding)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatRupiahCompact(collected)} collected of{" "}
              {formatRupiahCompact(invoiced)}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <RingGauge
              value={collectionRate}
              size={56}
              stroke={6}
              label="Collected share of invoiced sales"
              className="text-emerald-500"
            >
              <span className="text-xs font-semibold">
                {formatPercent(collectionRate)}
              </span>
            </RingGauge>
            <span className="text-xs leading-tight text-muted-foreground">
              collection
              <br />
              rate
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {/* One strip split by age, so the share of old debt reads at a glance. */}
          <div
            className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
            aria-hidden
          >
            {buckets.map((bucket) =>
              bucket.amount > 0 ? (
                <div
                  key={bucket.key}
                  className={cn(
                    "h-full first:rounded-l-full last:rounded-r-full",
                    bucketTone[bucket.key].fill,
                  )}
                  style={{
                    width: `${(bucket.amount / Math.max(outstanding, 1)) * 100}%`,
                  }}
                />
              ) : null,
            )}
          </div>
          <dl className="grid grid-cols-3 gap-2">
            {buckets.map((bucket) => (
              <div
                key={bucket.key}
                className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-muted/50 px-2.5 py-2"
              >
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    aria-hidden
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      bucketTone[bucket.key].fill,
                    )}
                  />
                  <span className="truncate">{bucket.label}</span>
                </dt>
                <dd className="truncate text-sm font-semibold tabular-nums">
                  {formatRupiahCompact(bucket.amount)}
                </dd>
                <dd className="text-[0.6875rem] text-muted-foreground tabular-nums">
                  {plural(bucket.count, "invoice")}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {unpaid.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-xs text-muted-foreground">
              Unpaid invoices, oldest first
            </h3>
            <ul className="flex flex-col gap-1.5">
              {rows.map((invoice) => (
                <li
                  key={invoice.id}
                  className="flex items-center gap-3 text-sm"
                >
                  <span
                    className={cn(
                      "w-11 shrink-0 rounded-md py-0.5 text-center text-xs font-semibold tabular-nums",
                      bucketTone[bucketOf(invoice.aging)].chip,
                    )}
                    title={`${plural(invoice.aging, "day")} old`}
                  >
                    {invoice.aging}d
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {invoice.customer}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatRupiahCompact(invoice.outstanding)}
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
