import type { LucideIcon } from "lucide-react";
import {
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarXIcon,
  PlaneIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LeaveRow } from "../types/leave";

type SummaryItem = {
  label: string;
  count: number;
  unit: string;
  icon: LucideIcon;
  tone: string;
};

/** Empat angka ringkas di atas daftar cuti. */
export function LeaveSummary({
  rows,
  ready,
  today,
}: {
  rows: readonly LeaveRow[];
  ready: boolean;
  /** `yyyy-MM-dd`; kosong saat prerender. */
  today: string;
}) {
  const month = today.slice(0, 7);
  const items: SummaryItem[] = [
    {
      label: "To review",
      count: rows.filter((row) => row.status === "pending").length,
      unit: "requests",
      icon: CalendarClockIcon,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "On leave today",
      count: rows.filter(
        (row) =>
          row.status === "approved" &&
          row.startDate <= today &&
          today <= row.endDate,
      ).length,
      unit: "people",
      icon: PlaneIcon,
      tone: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    },
    {
      label: "Approved",
      count: rows.filter(
        (row) =>
          row.status === "approved" && row.reviewedAt.slice(0, 7) === month,
      ).length,
      unit: "this month",
      icon: CalendarCheckIcon,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Rejected",
      count: rows.filter(
        (row) =>
          row.status === "rejected" && row.reviewedAt.slice(0, 7) === month,
      ).length,
      unit: "this month",
      icon: CalendarXIcon,
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    },
  ];
  const show = ready && !!today;

  return (
    <section
      aria-label="Leave summary"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className="flex-row items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4"
          >
            <span
              aria-hidden
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-xl sm:size-11",
                item.tone,
              )}
            >
              <Icon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-sm text-muted-foreground">
                {item.label}
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">
                  {show ? item.count : "–"}
                </span>
                {show && (
                  <span className="text-xs text-muted-foreground">
                    {item.unit}
                  </span>
                )}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
