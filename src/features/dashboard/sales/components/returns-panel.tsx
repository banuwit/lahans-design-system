import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { BreakdownRow } from "../types/sales-dashboard";
import { formatPercent, formatRupiah } from "../utils/format";
import { BarList } from "./bar-list";

/** Approved returns this month: how large they are against sales and where they land. */
export function ReturnsPanel({
  monthLabel,
  approvedAmount,
  rate,
  byBranch,
}: {
  monthLabel: string;
  approvedAmount: number;
  rate: number;
  byBranch: readonly BreakdownRow[];
}) {
  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Sales returns</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-3">
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Approved value</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {formatRupiah(approvedAmount)}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Share of sales</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {formatPercent(rate, 2)}
            </dd>
          </div>
        </dl>

        <BarList
          items={byBranch}
          format={formatRupiah}
          unit="return"
          emptyText={`No approved returns in ${monthLabel}.`}
        />

      </CardContent>
    </Card>
  );
}
