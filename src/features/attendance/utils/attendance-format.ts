import type { BadgeTone } from "@/components/status-badge";
import type { AttendanceStatus } from "../types/attendance";

export const ATTENDANCE_STATUSES = ["on-time", "late", "absent", "leave"] as const;

export const statusLabels: Record<AttendanceStatus, string> = {
  "on-time": "On time",
  late: "Late",
  absent: "Absent",
  leave: "On leave",
};

export const statusTones: Record<AttendanceStatus, BadgeTone> = {
  "on-time": "emerald",
  late: "amber",
  absent: "rose",
  leave: "blue",
};

/** Warna cincin pin foto di peta (kelas utuh agar Tailwind menyimpannya). */
export const statusRingClasses: Record<AttendanceStatus, string> = {
  "on-time": "ring-emerald-500",
  late: "ring-amber-500",
  absent: "ring-rose-500",
  leave: "ring-blue-500",
};

export const statusFillClasses: Record<AttendanceStatus, string> = {
  "on-time": "bg-emerald-500",
  late: "bg-amber-500",
  absent: "bg-rose-500",
  leave: "bg-blue-500",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** `yyyy-MM-dd` → "Thursday, 10 December 2026". */
export function formatAttendanceDate(date: string) {
  return dateFormatter.format(new Date(`${date}T00:00:00`));
}

/** Tanggal lokal hari ini sebagai `yyyy-MM-dd`. */
export function todayIso(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** `[lng, lat]` → "-6.91750, 107.61910". */
export function formatCoordinates([lng, lat]: [number, number]) {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
