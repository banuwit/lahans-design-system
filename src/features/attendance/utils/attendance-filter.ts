import type { AttendanceRecord, AttendanceStatus } from "../types/attendance";
import { ATTENDANCE_STATUSES } from "./attendance-format";

/** Filter toolbar card absensi; berlaku untuk tab Map dan Table sekaligus. */
export type AttendanceFilters = {
  /** Nama, ID pegawai, atau cabang. */
  query: string;
  status: AttendanceStatus | null;
  /** Nama cabang (`employee.branch`). */
  branch: string | null;
};

export const emptyAttendanceFilters: AttendanceFilters = { query: "", status: null, branch: null };

export function hasAttendanceFilters(filters: AttendanceFilters) {
  return !!filters.query.trim() || filters.status !== null || filters.branch !== null;
}

function matchesQuery(record: AttendanceRecord, needle: string) {
  return (
    !needle ||
    record.employee.name.toLowerCase().includes(needle) ||
    record.employee.employeeId.toLowerCase().includes(needle) ||
    record.employee.branch.toLowerCase().includes(needle)
  );
}

/** Semua filter kecuali status; dasar angka di toggle status. */
function filterWithoutStatus(records: readonly AttendanceRecord[], filters: AttendanceFilters) {
  const needle = filters.query.trim().toLowerCase();
  return records.filter(
    (record) =>
      (filters.branch === null || record.employee.branch === filters.branch) &&
      matchesQuery(record, needle),
  );
}

export function filterAttendance(records: readonly AttendanceRecord[], filters: AttendanceFilters) {
  return filterWithoutStatus(records, filters).filter(
    (record) => filters.status === null || record.status === filters.status,
  );
}

/** Jumlah per status (dan total) setelah pencarian dan cabang diterapkan. */
export function countByStatus(
  records: readonly AttendanceRecord[],
  filters: AttendanceFilters,
): Record<AttendanceStatus | "all", number> {
  const base = filterWithoutStatus(records, filters);
  const counts = { all: base.length } as Record<AttendanceStatus | "all", number>;
  for (const status of ATTENDANCE_STATUSES) {
    counts[status] = base.filter((record) => record.status === status).length;
  }
  return counts;
}
