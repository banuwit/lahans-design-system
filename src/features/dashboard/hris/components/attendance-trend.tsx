"use client";

import { Bar, BarChart, CartesianGrid, Rectangle, XAxis, YAxis } from "recharts";
import type { RectangleProps } from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

import type { AttendanceDay } from "../types/hris-dashboard";
import { formatLongDate, formatPercent, formatWeekdayDay } from "../utils/format";
import { checkInRate } from "../utils/hris-data";

// Warna status sama dengan modul Attendance; langkah warnanya sudah dicek aman
// untuk buta warna di mode terang dan gelap. Urutan tumpukan ikut urutan ini.
const chartConfig = {
  onTime: { label: "On time", color: "var(--color-emerald-600)" },
  late: {
    label: "Late",
    theme: { light: "var(--color-amber-500)", dark: "var(--color-amber-600)" },
  },
  absent: { label: "Absent", color: "var(--color-rose-600)" },
  leave: { label: "On leave", color: "var(--color-blue-500)" },
} satisfies ChartConfig;

const series = ["onTime", "late", "absent", "leave"] as const;

// Kelas utuh agar Tailwind menyimpannya (dan variabel warnanya ikut tersedia).
const swatches: Record<(typeof series)[number], string> = {
  onTime: "bg-emerald-600",
  late: "bg-amber-500 dark:bg-amber-600",
  absent: "bg-rose-600",
  leave: "bg-blue-500",
};

type StatusKey = (typeof series)[number];

/**
 * Hanya segmen teratas yang terisi di tiap batang yang membulat di sudut atas
 * (sama dengan "Joined by year"); segmen di bawahnya tetap lurus agar tumpukan rapat.
 */
function stackShape(key: StatusKey) {
  return function StackedBar(props: RectangleProps & { payload?: AttendanceDay }) {
    const top = [...series].reverse().find((status) => (props.payload?.[status] ?? 0) > 0);
    return <Rectangle {...props} radius={top === key ? [4, 4, 0, 0] : 0} />;
  };
}

/**
 * Attendance over the last working days, one stacked bar per day. Shows whether
 * today is unusual and whether lateness or absence is building up.
 */
export function AttendanceTrend({ days }: { days: readonly AttendanceDay[] }) {
  const rates = days.map(checkInRate);
  const averageRate = rates.reduce((sum, rate) => sum + rate, 0) / (rates.length || 1);
  const averageLate = days.reduce((sum, day) => sum + day.late, 0) / (days.length || 1);
  const lowest = days.reduce<AttendanceDay | undefined>(
    (worst, day) => (!worst || checkInRate(day) < checkInRate(worst) ? day : worst),
    undefined,
  );
  const data = days.map((day) => ({ ...day, label: formatWeekdayDay(day.date) }));

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Attendance trend</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Average check-in rate</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {formatPercent(averageRate)}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3">
            <dt className="text-xs text-muted-foreground">Late arrivals per day</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {averageLate.toFixed(1)}
            </dd>
          </div>
          {lowest && (
            <div className="col-span-2 flex min-w-0 flex-col gap-0.5 rounded-lg border px-4 py-3 sm:col-span-1">
              <dt className="text-xs text-muted-foreground">Lowest day</dt>
              <dd className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl font-semibold tabular-nums">
                {formatPercent(checkInRate(lowest))}
                <span className="text-xs font-normal text-muted-foreground">
                  {formatWeekdayDay(lowest.date)}
                </span>
              </dd>
            </div>
          )}
        </dl>

        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-64 w-full flex-1"
          role="img"
          aria-label={`Attendance by status for the last ${days.length} working days; average check-in rate ${formatPercent(averageRate)}`}
        >
          <BarChart data={data} accessibilityLayer margin={{ left: 0, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeOpacity={0.6} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis width={32} tickLine={false} axisLine={false} tickMargin={4} allowDecimals={false} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", fillOpacity: 0.5 }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const date = payload?.[0]?.payload?.date;
                    return typeof date === "string" ? formatLongDate(date) : "";
                  }}
                />
              }
            />
            {series.map((key) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="status"
                fill={`var(--color-${key})`}
                stroke="var(--card)"
                strokeWidth={1.5}
                shape={stackShape(key)}
                maxBarSize={44}
              />
            ))}
          </BarChart>
        </ChartContainer>

        {/* Legenda sendiri agar urutannya sama dengan urutan tumpukan. */}
        <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {series.map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-[2px]", swatches[key])} />
              {chartConfig[key].label}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
