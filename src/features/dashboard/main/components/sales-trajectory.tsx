"use client";

import { useState } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";

import { ChartPeriodTabs } from "@/components/chart/chart-card";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { SalesPoint } from "../utils/dashboard-data";
import { formatPercent, formatRupiahCompact } from "../utils/format";

const chartConfig = {
  current: { label: "December", color: "var(--primary)" },
  previous: { label: "November", color: "var(--muted-foreground)" },
  currentDaily: { label: "December", color: "var(--primary)" },
  previousDaily: { label: "November", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

const views = [
  { value: "cumulative", label: "Cumulative" },
  { value: "daily", label: "Daily" },
] as const;

type View = (typeof views)[number]["value"];

/**
 * Month-to-date sales against last month and the monthly target. Cumulative
 * view answers "are we on pace?"; daily view shows which days carried it.
 */
export function SalesTrajectory({
  series,
  monthToDate,
  projected,
  target,
  targetProgress,
}: {
  series: readonly SalesPoint[];
  monthToDate: number;
  projected: number;
  target: number;
  targetProgress: number;
}) {
  const [view, setView] = useState<View>("cumulative");
  const onPace = projected >= target;

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Sales trajectory</CardTitle>
        <CardDescription>December invoices compared with November</CardDescription>
        <CardAction>
          <ChartPeriodTabs
            label="Chart view"
            value={view}
            options={views}
            onValueChange={setView}
          />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Month to date</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {formatRupiahCompact(monthToDate)}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Projected at current pace</dt>
            <dd className="flex items-baseline gap-2 font-heading text-xl font-semibold tabular-nums">
              {formatRupiahCompact(projected)}
              <span
                className={
                  onPace
                    ? "text-xs font-medium text-emerald-700 dark:text-emerald-400"
                    : "text-xs font-medium text-amber-700 dark:text-amber-400"
                }
              >
                {onPace ? "On track" : "Below target"}
              </span>
            </dd>
          </div>
          <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
            <dt className="flex justify-between text-xs text-muted-foreground">
              <span>Target {formatRupiahCompact(target)}</span>
              <span className="tabular-nums">{formatPercent(targetProgress)}</span>
            </dt>
            <dd className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(targetProgress, 1) * 100}%` }}
              />
            </dd>
          </div>
        </dl>

        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-72 w-full flex-1"
          role="img"
          aria-label={`${view === "cumulative" ? "Cumulative" : "Daily"} sales for December compared with November`}
        >
          <ComposedChart data={[...series]} accessibilityLayer margin={{ left: 0, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="main-sales-previous" x1="0" y1="0" x2="0" y2="1">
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
              cursor={{ stroke: "var(--border)", fill: "var(--muted)", fillOpacity: 0.4 }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => `Day ${payload?.[0]?.payload?.day ?? ""}`}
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
            {view === "cumulative" ? (
              <>
                <ReferenceLine
                  y={target}
                  stroke="var(--foreground)"
                  strokeOpacity={0.4}
                  strokeDasharray="4 4"
                  label={{
                    value: "Target",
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
                  fill="url(#main-sales-previous)"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="current"
                  stroke="var(--color-current)"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls={false}
                />
              </>
            ) : (
              <>
                <Bar dataKey="previousDaily" fill="var(--color-previousDaily)" fillOpacity={0.25} radius={[3, 3, 0, 0]} />
                <Bar dataKey="currentDaily" fill="var(--color-currentDaily)" radius={[3, 3, 0, 0]} />
              </>
            )}
            <ChartLegend content={<ChartLegendContent />} />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
