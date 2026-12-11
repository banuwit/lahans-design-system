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
import type { CreditRow } from "../types/sales-dashboard";
import { formatPercent, formatRupiahCompact, plural } from "../utils/format";
import { PaginationFooter } from "./pagination-footer";
import { RingGauge } from "./ring-gauge";

const pageSize = 5;

type Level = "over" | "near" | "healthy";

const levels: Record<
  Level,
  { label: string; ring: string; text: string; tile: string }
> = {
  over: {
    label: "Over limit",
    ring: "text-destructive",
    text: "text-destructive",
    tile: "bg-destructive/8 text-destructive",
  },
  near: {
    label: "Near limit",
    ring: "text-amber-500",
    text: "text-amber-700 dark:text-amber-400",
    tile: "bg-amber-400/12 text-amber-700 dark:text-amber-400",
  },
  healthy: {
    label: "Healthy",
    ring: "text-emerald-500",
    text: "text-muted-foreground",
    tile: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
};

function levelOf(utilization: number): Level {
  if (utilization > 1) return "over";
  if (utilization >= 0.8) return "near";
  return "healthy";
}

/** Each customer's balance as a ring against its credit limit, with the headroom left or the overrun. */
export function CreditLimitWatch({
  rows: customers,
  unlimitedCount,
  unlimitedAmount,
}: {
  rows: readonly CreditRow[];
  unlimitedCount: number;
  unlimitedAmount: number;
}) {
  const { rows, ...pager } = usePagination(customers, pageSize);
  const counts = customers.reduce<Record<Level, number>>(
    (total, row) => ({
      ...total,
      [levelOf(row.utilization)]: total[levelOf(row.utilization)] + 1,
    }),
    { over: 0, near: 0, healthy: 0 },
  );

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Credit limit usage</CardTitle>
        <CardDescription>
          Open balance against each customer&apos;s limit
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <dl className="grid grid-cols-3 gap-2">
          {(Object.keys(levels) as Level[]).map((key) => (
            <div
              key={key}
              className={cn(
                "flex flex-col gap-0.5 rounded-lg px-2.5 py-2",
                levels[key].tile,
              )}
            >
              <dt className="truncate text-xs">{levels[key].label}</dt>
              <dd className="text-xl font-semibold tabular-nums">
                {counts[key]}
              </dd>
            </div>
          ))}
        </dl>

        {customers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No customer with a credit limit has an open invoice.
          </p>
        ) : (
          <ol className="-my-1 flex flex-col divide-y">
            {rows.map((row) => {
              const level = levels[levelOf(row.utilization)];
              const headroom = row.limit - row.outstanding;
              return (
                <li key={row.code} className="flex items-center gap-3 py-2">
                  <RingGauge
                    value={row.utilization}
                    label={`${row.name} credit used`}
                    className={level.ring}
                  >
                    <span className="text-[0.625rem] font-semibold">
                      {formatPercent(row.utilization)}
                    </span>
                  </RingGauge>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {row.name}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatRupiahCompact(row.outstanding)} of{" "}
                      {formatRupiahCompact(row.limit)}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-right text-xs tabular-nums",
                      level.text,
                    )}
                  >
                    <span className="block font-semibold">
                      {formatRupiahCompact(Math.abs(headroom))}
                    </span>
                    {headroom < 0 ? "over" : "left"}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        {unlimitedCount > 0 && (
          <p className="text-xs text-pretty text-muted-foreground">
            {plural(unlimitedCount, "more customer")}{" "}
            {unlimitedCount === 1 ? "owes" : "owe"}{" "}
            {formatRupiahCompact(unlimitedAmount)} with no credit limit set.
          </p>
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
