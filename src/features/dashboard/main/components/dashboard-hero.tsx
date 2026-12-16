import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";

import type { AttendanceToday, KpiItem } from "../types/dashboard";
import { formatLongDate } from "../utils/format";
import { AttendanceDial } from "./attendance-dial";
import { DashboardHeroArt } from "./dashboard-hero-art";
import { TrendDelta } from "./trend-delta";

/**
 * Opening panel: welcome heading, headline KPIs as translucent tiles, and
 * today's attendance dial. The background follows the sidebar colors
 * (bg-sidebar-surface-reverse), so it changes with the AppSwitcher. The
 * abstract circle illustration fills the background at low opacity.
 */
export function DashboardHero({
  asOf,
  userName,
  kpis,
  attendance,
}: {
  asOf: string;
  userName: string;
  kpis: readonly KpiItem[];
  attendance: AttendanceToday;
}) {
  return (
    <section
      aria-labelledby="dashboard-hero-title"
      data-slot="dashboard-hero"
      className="relative isolate overflow-hidden rounded-xl text-sidebar-foreground shadow-surface"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-sidebar-surface-reverse" />
      <DashboardHeroArt />
      {/* Impact: semua teks dan grafik Attendance putih (permintaan desain). */}
      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8 in-data-[app=impact]:text-white in-data-[app=impact]:**:text-white">
        <div className="@container/hero flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-sidebar-foreground/75">
              <time dateTime={asOf}>{formatLongDate(asOf)}</time>
            </p>
            <h2
              id="dashboard-hero-title"
              className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            >
              Welcome back, {userName}
            </h2>
          </div>

          <ul aria-label="Key metrics" className="grid grid-cols-2 gap-2 @2xl/hero:grid-cols-4">
            {kpis.map((item) => (
              <li key={item.label} className="min-w-0">
                <Link
                  href={item.href}
                  title={`${item.section}: ${item.label}`}
                  className="group/kpi flex h-full flex-col gap-0.5 rounded-xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 px-3 py-2 shadow-xs outline-none backdrop-blur-sm transition-colors hover:bg-sidebar-foreground/15 focus-visible:ring-2 focus-visible:ring-sidebar-foreground"
                >
                  <span className="flex items-center justify-between gap-1 text-xs text-sidebar-foreground/75">
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRightIcon
                      aria-hidden
                      className="size-3 shrink-0 opacity-0 transition-opacity group-hover/kpi:opacity-100 group-focus-visible/kpi:opacity-100"
                    />
                  </span>
                  <span className="font-heading text-lg leading-tight font-semibold tracking-tight tabular-nums">
                    {item.value}
                  </span>
                  {(item.delta || item.context) && (
                    <span className="flex min-w-0 items-center gap-x-1 text-[0.6875rem] text-sidebar-foreground/70">
                      {item.delta && <TrendDelta delta={item.delta} className="text-[0.6875rem] text-sidebar-foreground" />}
                      {item.context && <span className="truncate">{item.context}</span>}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-1 lg:self-stretch lg:justify-center lg:border-l lg:border-sidebar-foreground/15 lg:pl-8 in-data-[app=impact]:[--sidebar-foreground:#fff]">
          <h3 className="text-sm font-medium text-sidebar-foreground/80">Attendance today</h3>
          <AttendanceDial attendance={attendance} />
        </div>
      </div>
    </section>
  );
}
