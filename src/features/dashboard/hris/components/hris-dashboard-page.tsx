"use client";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useToday } from "@/hooks/use-today";

import { formatLongDate } from "../utils/format";
import { HrisDashboardContent } from "./hris-dashboard-content";

/**
 * HRIS dashboard: who is at work today, what HR has to decide, and how the
 * workforce is made up. "Today" and the stored module data are only known in
 * the browser, so the content renders after hydration.
 */
export function HrisDashboardPage() {
  const today = useToday();

  return (
    <AppBody>
      <PageHeading title="HRIS" currentPage="HRIS">
        {today && (
          <p className="text-sm text-muted-foreground">
            <time dateTime={today}>{formatLongDate(today)}</time>
          </p>
        )}
      </PageHeading>

      {today ? (
        <HrisDashboardContent today={today} />
      ) : (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading HRIS dashboard">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
          <div className="grid gap-4 xl:grid-cols-3">
            <Skeleton className="h-112 rounded-xl xl:col-span-2" />
            <Skeleton className="h-112 rounded-xl" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl md:col-span-2 xl:col-span-1" />
          </div>
        </div>
      )}
    </AppBody>
  );
}
