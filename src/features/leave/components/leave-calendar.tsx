"use client";

import { useMemo } from "react";
import { addDays } from "date-fns";
import { CalendarOffIcon } from "lucide-react";

import {
  EventCalendar,
  type EventCalendarRenderEventProps,
} from "@/components/event-calendar/event-calendar";
import { EventCalendarContent } from "@/components/event-calendar/event-calendar-content";
import { EventCalendarNav } from "@/components/event-calendar/event-calendar-nav";
import type {
  CalendarEvent,
  CalendarView,
} from "@/components/event-calendar/event-calendar-types";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { LeaveRow } from "../types/leave";
import { formatPeriod, parseDay } from "../utils/leave-dates";
import {
  LEAVE_TYPES,
  statusLabels,
  statusColors,
  statusSwatchClasses,
  typeDotClasses,
  typeLabels,
} from "../utils/leave-options";

const VIEWS: CalendarView[] = ["month", "agenda"];
const READ_ONLY = { drag: false, resize: false, selectSlot: false };

/** Titik = jenis cuti; warna latar bar = status. */
function TypeDot({ row }: { row: LeaveRow }) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full", typeDotClasses[row.type])}
    />
  );
}

function renderLeaveEvent({
  occurrence,
}: EventCalendarRenderEventProps<LeaveRow>) {
  const row = occurrence.event.data;
  if (!row) return undefined;
  return (
    <>
      <TypeDot row={row} />
      <span className="truncate font-medium">{row.employee.name}</span>
    </>
  );
}

function renderLeaveAgendaEvent({
  occurrence,
}: EventCalendarRenderEventProps<LeaveRow>) {
  const row = occurrence.event.data;
  if (!row) return undefined;
  return (
    <>
      <TypeDot row={row} />
      <span className="min-w-0 flex-1 truncate font-medium">
        {row.employee.name}
      </span>
      <span className="text-muted-foreground hidden truncate sm:inline">
        {typeLabels[row.type]}, {formatPeriod(row.startDate, row.endDate)}
      </span>
      <span className="text-muted-foreground shrink-0 text-xs">
        {statusLabels[row.status]}
      </span>
    </>
  );
}

function leaveTooltip(row: LeaveRow) {
  return `${row.employee.name}: ${typeLabels[row.type]}, ${formatPeriod(row.startDate, row.endDate)} (${statusLabels[row.status]})`;
}

/**
 * Kalender cuti: grid bulan dengan bar per pengajuan, berwarna menurut jenis.
 * Rejected tidak ditampilkan karena tidak ada yang benar-benar cuti.
 * Hanya-baca, klik bar membuka detail.
 */
export function LeaveCalendar({
  rows,
  today,
  onOpen,
}: {
  rows: readonly LeaveRow[];
  /** `yyyy-MM-dd`; bulan yang pertama ditampilkan. */
  today: string;
  onOpen: (row: LeaveRow) => void;
}) {
  const events = useMemo(
    () =>
      rows
        .filter((row) => row.status !== "rejected")
        .map((row): CalendarEvent<LeaveRow> => ({
          id: row.id,
          title: row.employee.name,
          start: parseDay(row.startDate),
          // `end` eksklusif: hari terakhir ikut tergambar.
          end: addDays(parseDay(row.endDate), 1),
          allDay: true,
          color: statusColors[row.status],
          readOnly: true,
          data: row,
        })),
    [rows],
  );

  return (
    <div className="flex flex-col gap-3">
      <ul
        aria-label="Legend"
        className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
      >
        {(["approved", "pending"] as const).map((status) => (
          <li key={status} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn(
                "h-2.5 w-4 rounded-sm ring-1 ring-inset",
                statusSwatchClasses[status],
              )}
            />
            {statusLabels[status]}
          </li>
        ))}
        <li aria-hidden className="bg-border h-3 w-px" />
        {LEAVE_TYPES.map((type) => (
          <li key={type} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn("size-2 rounded-full", typeDotClasses[type])}
            />
            {typeLabels[type]}
          </li>
        ))}
      </ul>

      {events.length === 0 ? (
        <Empty className="rounded-lg border border-dashed py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarOffIcon />
            </EmptyMedia>
            <EmptyTitle>No leave to show</EmptyTitle>
            <EmptyDescription>
              Rejected requests aren’t shown on the calendar. Change the filters
              or switch to Table.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <EventCalendar<LeaveRow>
          events={events}
          views={VIEWS}
          defaultView="month"
          defaultDate={parseDay(today)}
          weekStartsOn={1}
          fixedWeeks={false}
          // Halaman sudah menggulung: baris minggu tumbuh mengikuti isinya
          // alih-alih menggulung di dalam kartu.
          scrollMode="page"
          maxEventsPerCell={4}
          agendaDayCount={14}
          offDays
          interactions={READ_ONLY}
          renderEvent={renderLeaveEvent}
          renderAgendaEvent={renderLeaveAgendaEvent}
          eventTooltip
          renderEventTooltip={({ occurrence, label }) =>
            occurrence.event.data ? leaveTooltip(occurrence.event.data) : label
          }
          onEventClick={(occurrence) => {
            if (occurrence.event.data) onOpen(occurrence.event.data);
          }}
          className="w-full"
        >
          <EventCalendarNav className="min-w-0" />
          <EventCalendarContent />
        </EventCalendar>
      )}
    </div>
  );
}
