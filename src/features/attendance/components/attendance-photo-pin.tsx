"use client";

import { cn } from "@/lib/utils";
import type { CheckedInRecord } from "../types/attendance";
import { statusFillClasses, statusLabels, statusRingClasses } from "../utils/attendance-format";

/** Pin peta berupa foto selfie check-in; warna cincin mengikuti status. */
export function AttendancePhotoPin({
  record,
  selected,
  onSelect,
}: {
  record: CheckedInRecord;
  selected: boolean;
  onSelect: () => void;
}) {
  const { employee, checkIn, status } = record;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${employee.name}, check-in ${checkIn.time}, ${statusLabels[status]}`}
      title={`${employee.name} · ${checkIn.time}`}
      className="group flex cursor-pointer flex-col items-center outline-none"
    >
      <span
        className={cn(
          "relative block overflow-hidden rounded-full bg-muted shadow-md ring-[3px] ring-offset-2 ring-offset-background transition-[width,height] duration-200",
          "group-hover:shadow-lg group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring",
          statusRingClasses[status],
          selected ? "size-14" : "size-10",
        )}
      >
        {/* Foto dari URL eksternal API absensi; next/image butuh remotePatterns per host. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={checkIn.photoUrl}
          alt=""
          loading="lazy"
          draggable={false}
          className="size-full object-cover"
        />
      </span>
      <span aria-hidden className={cn("-mt-0.5 h-2.5 w-[3px] rounded-b-full", statusFillClasses[status])} />
      <span aria-hidden className="size-1.5 rounded-full bg-foreground/40" />
    </button>
  );
}
