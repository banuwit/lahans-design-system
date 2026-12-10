"use client";

import { useState } from "react";

import { ChartPeriodTabs } from "@/components/chart/chart-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { employmentTypeLabels } from "@/features/employee/utils/employee-options";
import { cn } from "@/lib/utils";

import type { MixDimension, MixRow } from "../types/hris-dashboard";
import { formatPercent } from "../utils/format";

const views = [
  { value: "division", label: "Division" },
  { value: "branch", label: "Branch" },
  { value: "grade", label: "Grade" },
] as const satisfies readonly { value: MixDimension; label: string }[];

// Satu warna, makin pekat makin tetap: urutannya memang bertingkat (tetap →
// kontrak → magang), jadi terbaca tanpa bergantung pada beda warna.
const types = [
  { key: "tetap", fill: "bg-primary" },
  { key: "kontrak", fill: "bg-primary/55" },
  { key: "magang", fill: "bg-primary/25" },
] as const;

/**
 * Active headcount by division, branch, or grade, each bar split by employment
 * type. Shows where the workforce sits and how much of it is not permanent.
 */
export function WorkforceMix({
  data,
  activeCount,
}: {
  data: Record<MixDimension, readonly MixRow[]>;
  activeCount: number;
}) {
  const [view, setView] = useState<MixDimension>("division");
  const rows = data[view];
  const max = Math.max(...rows.map((row) => row.total), 1);
  const totals = types.map((type) => ({
    ...type,
    count: rows.reduce((sum, row) => sum + row[type.key], 0),
  }));

  return (
    <Card className="min-w-0 shrink-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <CardTitle>Workforce mix</CardTitle>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {totals.map((type) => (
            <li key={type.key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-[2px]", type.fill)} />
              {employmentTypeLabels[type.key]}
              <span className="font-medium text-foreground tabular-nums">{type.count}</span>
              <span className="tabular-nums">
                {formatPercent(activeCount ? type.count / activeCount : 0)}
              </span>
            </li>
          ))}
        </ul>
        <ChartPeriodTabs label="Group by" value={view} options={views} onValueChange={setView} />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active employees yet. Add them on the Employee page.
          </p>
        ) : (
          <ol className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <li key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate">{row.label}</span>
                  <span className="shrink-0 font-medium tabular-nums">{row.total}</span>
                </div>
                <div
                  className="flex h-2 gap-0.5"
                  style={{ width: `${(row.total / max) * 100}%` }}
                  aria-hidden
                >
                  {types.map(
                    (type) =>
                      row[type.key] > 0 && (
                        <div
                          key={type.key}
                          title={`${employmentTypeLabels[type.key]}: ${row[type.key]}`}
                          className={cn("h-full min-w-1 rounded-[2px]", type.fill)}
                          style={{ flexGrow: row[type.key], flexBasis: 0 }}
                        />
                      ),
                  )}
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {types
                    .filter((type) => row[type.key] > 0)
                    .map((type) => `${row[type.key]} ${employmentTypeLabels[type.key].toLowerCase()}`)
                    .join(", ")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
