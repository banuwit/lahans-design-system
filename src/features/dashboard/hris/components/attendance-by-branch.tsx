import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { AttendanceTally, BranchAttendance } from "../types/hris-dashboard";
import { formatPercent } from "../utils/format";
import { checkInRate, checkedIn } from "../utils/hris-data";

// Kelas utuh agar Tailwind menyimpannya; warna sama dengan chart Attendance trend.
const statuses = [
  { key: "onTime", label: "On time", fill: "bg-emerald-600" },
  { key: "late", label: "Late", fill: "bg-amber-500 dark:bg-amber-600" },
  { key: "absent", label: "Absent", fill: "bg-rose-600" },
  { key: "leave", label: "On leave", fill: "bg-blue-500" },
] as const satisfies readonly { key: keyof AttendanceTally; label: string; fill: string }[];

/** Today's attendance per branch as one split bar each, lowest check-in rate first. */
export function AttendanceByBranch({ rows }: { rows: readonly BranchAttendance[] }) {
  return (
    <Card className="h-full min-w-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <CardTitle>Today by branch</CardTitle>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {statuses.map((status) => (
            <li key={status.key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-[2px]", status.fill)} />
              {status.label}
            </li>
          ))}
        </ul>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attendance recorded yet today.</p>
        ) : (
          <ol className="flex flex-col gap-3.5">
            {rows.map((row) => (
              <li key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate">{row.label}</span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatPercent(checkInRate(row))}
                  </span>
                </div>
                <div className="flex h-2 gap-0.5" aria-hidden>
                  {statuses.map(
                    (status) =>
                      row[status.key] > 0 && (
                        <div
                          key={status.key}
                          title={`${status.label}: ${row[status.key]}`}
                          className={cn("h-full min-w-1 rounded-[2px]", status.fill)}
                          style={{ flexGrow: row[status.key], flexBasis: 0 }}
                        />
                      ),
                  )}
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {checkedIn(row)} of {row.total} checked in
                  {row.late > 0 && `, ${row.late} late`}
                  {row.absent > 0 && `, ${row.absent} absent`}
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
