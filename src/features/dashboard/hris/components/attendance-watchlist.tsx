"use client";

import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { usePagination } from "../hooks/use-pagination";
import type { WatchlistRow } from "../types/hris-dashboard";
import { PaginationFooter } from "./pagination-footer";

const pageSize = 5;

/** Employees whose lateness or absence keeps repeating, worst first. */
export function AttendanceWatchlist({
  rows: watchlist,
}: {
  rows: readonly WatchlistRow[];
}) {
  const { rows, ...pager } = usePagination(watchlist, pageSize);

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Attendance watchlist</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nobody has repeated late arrivals or absences in this period.
          </p>
        ) : (
          <ul className="-my-2.5 divide-y">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center gap-3 py-2.5">
                <PersonAvatar name={row.name} size="lg" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{row.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{row.position}</span>
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                  {row.absent > 0 && <StatusBadge tone="rose">{row.absent} absent</StatusBadge>}
                  {row.late > 0 && <StatusBadge tone="amber">{row.late} late</StatusBadge>}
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
