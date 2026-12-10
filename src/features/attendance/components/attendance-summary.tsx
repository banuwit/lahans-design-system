import type { LucideIcon } from "lucide-react";
import {
  AlarmClockIcon,
  CalendarOffIcon,
  UserCheckIcon,
  UserXIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AttendanceRecord, AttendanceStatus } from "../types/attendance";

type SummaryItem = {
  label: string;
  count: number;
  icon: LucideIcon;
  tone: string;
};

function count(
  rows: readonly AttendanceRecord[],
  ...statuses: AttendanceStatus[]
) {
  return rows.filter((row) => statuses.includes(row.status)).length;
}

/** Empat angka ringkas absensi pada tanggal terpilih. */
export function AttendanceSummary({
  rows,
  ready,
}: {
  rows: readonly AttendanceRecord[];
  ready: boolean;
}) {
  const total = rows.length;
  const items: SummaryItem[] = [
    {
      label: "Checked in",
      count: count(rows, "on-time", "late"),
      icon: UserCheckIcon,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Late",
      count: count(rows, "late"),
      icon: AlarmClockIcon,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "Absent",
      count: count(rows, "absent"),
      icon: UserXIcon,
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    },
    {
      label: "On leave",
      count: count(rows, "leave"),
      icon: CalendarOffIcon,
      tone: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
  ];

  return (
    <section
      aria-label="Attendance summary"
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
                  {ready ? item.count : "–"}
                </span>
                {ready && total > 0 && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    of {total}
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
