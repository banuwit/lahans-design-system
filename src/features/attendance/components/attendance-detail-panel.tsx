import {
  ArrowLeftIcon,
  ClockIcon,
  CrosshairIcon,
  LogOutIcon,
  MapPinIcon,
} from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { CheckedInRecord } from "../types/attendance";
import { SelfieImage } from "./attendance-selfie";
import {
  formatCoordinates,
  statusLabels,
  statusTones,
} from "../utils/attendance-format";

/** Panel mengambang di atas peta: foto selfie besar + detail check-in pegawai terpilih. */
export function AttendanceDetailPanel({
  record,
  onBack,
}: {
  record: CheckedInRecord;
  /** Tombol kembali ke daftar; kosongkan bila panel dipakai di dialog. */
  onBack?: () => void;
}) {
  const { employee, checkIn } = record;
  const rows = [
    { icon: ClockIcon, label: "Check-in", value: checkIn.time },
    {
      icon: LogOutIcon,
      label: "Check-out",
      value: record.checkOut ?? "Not yet",
    },
    { icon: MapPinIcon, label: "Location", value: checkIn.address },
    {
      icon: CrosshairIcon,
      label: "Coordinates",
      value: `${formatCoordinates(checkIn.position)} · ±${checkIn.accuracy} m`,
    },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        {onBack ? (
          <Button variant="ghost" size="sm" className="-ml-2" onClick={onBack}>
            <ArrowLeftIcon /> All check-ins
          </Button>
        ) : (
          <span />
        )}
        <StatusBadge tone={statusTones[record.status]}>
          {statusLabels[record.status]}
        </StatusBadge>
      </div>
      <SelfieImage
        photoUrl={checkIn.photoUrl}
        alt={`Check-in selfie of ${employee.name}`}
        className="aspect-[4/3] w-full rounded-lg bg-muted object-cover object-top"
      />
      <div>
        <p className="font-semibold">{employee.name}</p>
        <p className="text-xs text-muted-foreground">
          {employee.position} · {employee.department} ·{" "}
          <span className="tabular-nums">{employee.employeeId}</span>
        </p>
      </div>
      <dl className="flex flex-col gap-2 text-sm">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5">
            <Icon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <dt className="sr-only">{label}</dt>
            <dd className="min-w-0 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
