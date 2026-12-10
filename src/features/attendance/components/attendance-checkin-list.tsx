"use client";

import { PersonAvatar } from "@/components/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { CheckedInRecord } from "../types/attendance";
import { statusFillClasses, statusLabels } from "../utils/attendance-format";

/**
 * Panel di samping peta: check-in yang lolos filter toolbar card, urut jam.
 * Pencarian dan filter ada di toolbar, jadi panel ini cukup daftar.
 */
export function AttendanceCheckInList({
  records,
  ready,
  filtered,
  dateLabel,
  onSelect,
}: {
  /** Check-in setelah filter toolbar. */
  records: readonly CheckedInRecord[];
  ready: boolean;
  /** Ada filter aktif; mengubah pesan saat daftar kosong. */
  filtered: boolean;
  dateLabel: string;
  onSelect: (employeeId: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div>
        <p className="font-semibold">
          Check-ins{" "}
          {ready && (
            <span className="font-normal text-muted-foreground tabular-nums">
              {records.length}
            </span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">{dateLabel}</p>
      </div>

      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto">
        {!ready ? (
          <div className="flex flex-col gap-2 px-2" aria-busy>
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">
            {filtered
              ? "No check-ins match these filters. Absent and on-leave employees have no location."
              : "No one checked in on this date."}
          </p>
        ) : (
          <ul className="flex flex-col">
            {records.map((record) => (
              <li key={record.id}>
                <button
                  type="button"
                  onClick={() => onSelect(record.employee.id)}
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <PersonAvatar
                    name={record.employee.name}
                    src={record.checkIn.photoUrl}
                    fallback="icon"
                    size="lg"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {record.employee.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {record.checkIn.location === "field"
                        ? "Field visit"
                        : record.employee.branch}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-xs tabular-nums">
                    <span
                      aria-hidden
                      className={cn(
                        "size-1.5 rounded-full",
                        statusFillClasses[record.status],
                      )}
                    />
                    {record.checkIn.time}
                    <span className="sr-only">
                      , {statusLabels[record.status]}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
