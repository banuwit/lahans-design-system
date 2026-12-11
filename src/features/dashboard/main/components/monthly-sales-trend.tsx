"use client";

import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { MonthlySalesPoint } from "../utils/dashboard-data";
import { formatPercent, formatRupiahCompact } from "../utils/format";

type Trend = {
  points: readonly MonthlySalesPoint[];
  total: number;
  growth: number;
  average: number;
  monthsDone: number;
  projectedMonth: string;
  projectedGrowth: number;
};

/** Selisih persen dengan tanda, mis. "+12,3%". */
const signed = (ratio: number) => `${ratio >= 0 ? "+" : "-"}${formatPercent(Math.abs(ratio))}`;

const tone = (ratio: number) =>
  ratio >= 0
    ? "text-success"
    : "text-warning";

/**
 * Monthly sales this year against the same months last year. The running month
 * is a faded, dashed bar for the projection, so an unfinished month never reads as a drop.
 */
export function MonthlySalesTrend({ trend, year }: { trend: Trend; year: number }) {
  const chartConfig = {
    current: { label: `${year}`, color: "var(--chart-2)" },
    previous: { label: `${year - 1}`, color: "var(--chart-10)" },
    projected: { label: "Projected", color: "var(--chart-2)" },
  } satisfies ChartConfig;
  const through = trend.points[trend.monthsDone - 1]?.month ?? "";

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Monthly sales trend</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Jan–{through} total</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
              <span className="whitespace-nowrap">{formatRupiahCompact(trend.total)}</span>
              <span className={`text-xs font-medium whitespace-nowrap ${tone(trend.growth)}`}>
                {signed(trend.growth)} vs {year - 1}
              </span>
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Average per month</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {formatRupiahCompact(trend.average)}
            </dd>
          </div>
          <div className="col-span-2 flex flex-col gap-0.5 sm:col-span-1">
            <dt className="text-xs text-muted-foreground">{trend.projectedMonth} projected</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
              <span className="whitespace-nowrap">
                {formatRupiahCompact(trend.points[trend.monthsDone]?.projected ?? 0)}
              </span>
              <span className={`text-xs font-medium whitespace-nowrap ${tone(trend.projectedGrowth)}`}>
                {signed(trend.projectedGrowth)} vs {year - 1}
              </span>
            </dd>
          </div>
        </dl>

        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-72 w-full flex-1"
          role="img"
          aria-label={`Monthly sales for ${year} as bars, compared with ${year - 1} as a line`}
        >
          <ComposedChart data={[...trend.points]} accessibilityLayer margin={{ left: 0, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.6} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              width={56}
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              tickFormatter={(value: number) => formatRupiahCompact(value).replace("Rp ", "")}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)", fill: "var(--muted)", fillOpacity: 0.4 }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="text-muted-foreground">
                        {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatRupiahCompact(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="current" fill="var(--color-current)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            <Bar
              dataKey="projected"
              fill="var(--color-projected)"
              fillOpacity={0.3}
              stroke="var(--color-projected)"
              strokeDasharray="4 3"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Line
              type="monotone"
              dataKey="previous"
              stroke="var(--color-previous)"
              strokeWidth={2}
              dot={{ r: 3.5, strokeWidth: 2, stroke: "var(--card)", fill: "var(--color-previous)" }}
              activeDot={{ r: 5 }}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
