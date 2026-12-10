"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { HiringYear } from "../types/hris-dashboard";
import { formatPercent } from "../utils/format";

const chartConfig = {
  hires: { label: "Joined", color: "var(--chart-2)" },
} satisfies ChartConfig;

/**
 * Active employees by the year they joined, with tenure figures. The current
 * year is solid so a hiring surge (and the onboarding load it brings) stands out.
 */
export function HiringByYear({
  years,
  activeCount,
  medianTenure,
  underOneYear,
}: {
  years: readonly HiringYear[];
  activeCount: number;
  medianTenure: number;
  underOneYear: number;
}) {
  const current = years.at(-1)?.year;
  const data = years.map((item) => ({
    ...item,
    fill: item.year === current ? "url(#hires-current)" : "url(#hires-past)",
  }));
  const average = years.length ? years.reduce((sum, item) => sum + item.hires, 0) / years.length : 0;

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Joined by year</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-3">
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Median tenure</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {medianTenure.toFixed(1)} years
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Under one year</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
              {underOneYear}
              <span className="text-xs font-normal text-muted-foreground">
                {formatPercent(activeCount ? underOneYear / activeCount : 0)} of active
              </span>
            </dd>
          </div>
        </dl>

        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-48 w-full flex-1"
          role="img"
          aria-label={`Active employees by join year: ${years.map((item) => `${item.year} ${item.hires}`).join(", ")}`}
        >
          <BarChart data={data} accessibilityLayer margin={{ top: 20, left: 0, right: 4 }}>
            <defs>
              {/* Gradasi vertikal: tahun berjalan pekat, tahun lalu lebih pudar. */}
              <linearGradient id="hires-current" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-hires)" stopOpacity={1} />
                <stop offset="100%" stopColor="var(--color-hires)" stopOpacity={0.65} />
              </linearGradient>
              <linearGradient id="hires-past" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-hires)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="var(--color-hires)" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="year" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              width={24}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tickMargin={4}
              domain={[0, (max: number) => Math.max(Math.ceil(max * 1.2), 4)]}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", fillOpacity: 0.5 }}
              content={<ChartTooltipContent hideIndicator />}
            />
            <ReferenceLine
              y={average}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
            <Bar dataKey="hires" radius={[6, 6, 0, 0]} maxBarSize={44}>
              <LabelList dataKey="hires" position="top" offset={6} className="fill-foreground" fontSize={11} />
            </Bar>
          </BarChart>
        </ChartContainer>
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span aria-hidden className="w-5 border-t border-dashed border-muted-foreground" />
          Average {average.toFixed(1)} per year
        </p>
      </CardContent>
    </Card>
  );
}
