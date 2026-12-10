"use client";

import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { PacePoint } from "../types/sales-dashboard";
import { formatPercent, formatRupiahCompact, plural } from "../utils/format";

/**
 * Cumulative sales against the monthly target: the solid line is what has been
 * invoiced, the dashed line carries the current daily average to month end, and
 * the grey area is last month. It answers "will we hit the target?".
 */
export function PaceToTarget({
  series,
  monthLabel,
  previousMonthLabel,
  asOfDay,
  daysLeft,
  monthToDate,
  projected,
  target,
  targetProgress,
  averageDaily,
  requiredDaily,
}: {
  series: readonly PacePoint[];
  monthLabel: string;
  previousMonthLabel: string;
  asOfDay: number;
  daysLeft: number;
  monthToDate: number;
  projected: number;
  target: number;
  targetProgress: number;
  averageDaily: number;
  requiredDaily: number;
}) {
  const onPace = projected >= target;
  const chartConfig = {
    current: { label: monthLabel, color: "var(--chart-2)" },
    projected: { label: "Projected", color: "var(--chart-2)" },
    previous: { label: previousMonthLabel, color: "var(--chart-10)" },
  } satisfies ChartConfig;

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Pace to target</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Projected month end</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
              {formatRupiahCompact(projected)}
              <span
                className={
                  onPace
                    ? "text-xs font-medium text-emerald-700 dark:text-emerald-400"
                    : "text-xs font-medium text-amber-700 dark:text-amber-400"
                }
              >
                {formatPercent(projected / target)} of target
              </span>
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Daily average</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
              {formatRupiahCompact(averageDaily)}
              <span className="text-xs font-normal text-muted-foreground">
                needs {formatRupiahCompact(requiredDaily)}
              </span>
            </dd>
          </div>
          <div className="col-span-2 flex min-w-0 flex-col gap-1.5 rounded-lg border px-4 py-3 sm:col-span-1">
            <dt className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {formatRupiahCompact(monthToDate)} of {formatRupiahCompact(target)}
              </span>
              <span className="tabular-nums">{formatPercent(targetProgress)}</span>
            </dt>
            <dd className="flex flex-col gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(targetProgress, 1) * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{plural(daysLeft, "day")} left</span>
            </dd>
          </div>
        </dl>

        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-72 w-full flex-1"
          role="img"
          aria-label={`Cumulative sales for ${monthLabel} through day ${asOfDay}, projected to ${formatRupiahCompact(projected)} against a target of ${formatRupiahCompact(target)}, compared with ${previousMonthLabel}`}
        >
          <ComposedChart data={[...series]} accessibilityLayer margin={{ left: 0, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="sales-pace-previous" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-previous)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-previous)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeOpacity={0.6} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={4}
              tickFormatter={(day: number) => `${day}`}
            />
            <YAxis
              width={56}
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              tickFormatter={(value: number) => formatRupiahCompact(value).replace("Rp ", "")}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => `Day ${payload?.[0]?.payload?.day ?? ""}`}
                  formatter={(value, name, item) =>
                    // Di tanggal acuan proyeksi sama dengan realisasi; cukup tampil sekali.
                    name === "projected" && item.payload?.current !== undefined ? null : (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">
                          {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                        </span>
                        <span className="font-medium tabular-nums">
                          {formatRupiahCompact(Number(value))}
                        </span>
                      </div>
                    )
                  }
                />
              }
            />
            <ReferenceLine
              y={target}
              ifOverflow="extendDomain"
              stroke="var(--foreground)"
              strokeOpacity={0.4}
              strokeDasharray="4 4"
              label={{
                value: `Target ${formatRupiahCompact(target)}`,
                position: "insideTopLeft",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <Area
              type="monotone"
              dataKey="previous"
              stroke="var(--color-previous)"
              strokeOpacity={0.6}
              fill="url(#sales-pace-previous)"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3 }}
            />
            <Line
              type="linear"
              dataKey="projected"
              stroke="var(--color-projected)"
              strokeWidth={2}
              strokeDasharray="5 5"
              strokeOpacity={0.7}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="current"
              stroke="var(--color-current)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ChartContainer>

        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-chart-2" />
            {monthLabel}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-chart-2/70" />
            Projected
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-4 rounded-[2px] bg-chart-10/25" />
            {previousMonthLabel}
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
