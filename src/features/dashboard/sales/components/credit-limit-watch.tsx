"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { usePagination } from "../hooks/use-pagination";
import type { CreditRow } from "../types/sales-dashboard";
import { formatPercent, formatRupiahCompact, plural } from "../utils/format";
import { PaginationFooter } from "./pagination-footer";

const pageSize = 5;

function level(utilization: number) {
  if (utilization > 1) return { label: "Over limit", fill: "bg-destructive", text: "text-destructive" };
  if (utilization >= 0.8)
    return {
      label: "Near limit",
      fill: "bg-amber-500",
      text: "text-amber-700 dark:text-amber-400",
    };
  return { label: "", fill: "bg-primary/45", text: "text-muted-foreground" };
}

/** Outstanding balance against each customer's credit limit, tightest first. */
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

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Credit limit usage</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {customers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No customer with a credit limit has an open invoice.
          </p>
        ) : (
          <ol className="flex flex-col gap-3.5">
            {rows.map((row) => {
              const state = level(row.utilization);
              return (
                <li key={row.code} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate">{row.name}</span>
                    <span className={cn("shrink-0 text-xs font-medium tabular-nums", state.text)}>
                      {state.label && `${state.label}, `}
                      {formatPercent(row.utilization)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", state.fill)}
                      style={{ width: `${Math.min(row.utilization, 1) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatRupiahCompact(row.outstanding)} of {formatRupiahCompact(row.limit)}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
        {unlimitedCount > 0 && (
          <p className="text-xs text-pretty text-muted-foreground">
            {plural(unlimitedCount, "more customer")} {unlimitedCount === 1 ? "owes" : "owe"}{" "}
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
