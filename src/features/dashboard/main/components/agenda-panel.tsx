import Link from "next/link";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import type { AgendaItem } from "../types/dashboard";
import { daysBetween, formatDayNumber, formatMonthShort } from "../utils/format";

/** Upcoming dates from Calendar, Pengumuman, E-Learning, Payroll, and strategy. */
export function AgendaPanel({ items, asOf }: { items: readonly AgendaItem[]; asOf: string }) {
  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Coming up</CardTitle>
        <CardDescription>Next {items.length} dates across the company</CardDescription>
        <CardAction>
          <Link
            href="/calendar"
            className="text-sm text-primary-text underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Calendar
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol className="relative flex flex-col gap-4 before:absolute before:top-2 before:bottom-2 before:left-[1.375rem] before:w-px before:bg-border">
          {items.map((item) => {
            const inDays = daysBetween(asOf, item.date);
            return (
              <li key={item.id} className="relative flex gap-3">
                <time
                  dateTime={item.date}
                  className="z-10 flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-card ring-1 ring-border"
                >
                  <span className="font-heading text-base leading-none font-semibold tabular-nums">
                    {formatDayNumber(item.date)}
                  </span>
                  <span className="text-[0.6875rem] leading-tight text-muted-foreground">
                    {formatMonthShort(item.date)}
                  </span>
                </time>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link
                    href={item.href}
                    className="text-sm font-medium underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                  {item.progress !== undefined && (
                    <div
                      role="progressbar"
                      aria-label={`${item.title} completion`}
                      aria-valuenow={item.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-1.5 h-1 w-full max-w-48 overflow-hidden rounded-full bg-muted"
                    >
                      <div className="h-full rounded-full bg-primary" style={{ width: `${item.progress}%` }} />
                    </div>
                  )}
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.module}, in {inDays} {inDays === 1 ? "day" : "days"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
