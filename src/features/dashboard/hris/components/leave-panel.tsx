"use client";

import { PersonAvatar } from "@/components/person-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPeriod } from "@/features/leave/utils/leave-dates";
import { typeDotClasses, typeLabels } from "@/features/leave/utils/leave-options";
import { cn } from "@/lib/utils";

import { usePagination } from "../hooks/use-pagination";
import type { PendingLeave } from "../types/hris-dashboard";
import { plural } from "../utils/format";
import { PaginationFooter } from "./pagination-footer";

const pageSize = 5;
/** Menunggu selama ini (hari) atau lebih ditandai agar segera diputuskan. */
const SLOW_REVIEW_DAYS = 3;

/** Leave requests waiting for a decision, oldest first. */
export function LeavePanel({ pending }: { pending: readonly PendingLeave[] }) {
  const { rows, ...pager } = usePagination(pending, pageSize);

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Leave to review</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">No leave requests are waiting for a decision.</p>
        ) : (
          <ul className="-my-2.5 divide-y">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center gap-3 py-2.5">
                <PersonAvatar name={row.employee.name} size="lg" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{row.employee.name}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", typeDotClasses[row.type])} />
                    <span className="truncate">{typeLabels[row.type]}</span>
                  </span>
                </div>
                <div className="flex shrink-0 flex-col items-end text-xs tabular-nums">
                  <span>{formatPeriod(row.startDate, row.endDate)}</span>
                  <span
                    className={
                      row.waitingDays >= SLOW_REVIEW_DAYS
                        ? "font-medium text-amber-700 dark:text-amber-400"
                        : "text-muted-foreground"
                    }
                  >
                    {row.waitingDays === 0 ? "Today" : `${plural(row.waitingDays, "day")} waiting`}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <PaginationFooter
          first={pager.first}
          shown={rows.length}
          total={pager.total}
          page={pager.page}
          pageCount={pager.pageCount}
          onPageChange={pager.setPage}
        />
      </CardContent>
    </Card>
  );
}
