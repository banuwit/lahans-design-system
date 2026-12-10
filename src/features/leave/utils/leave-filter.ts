import type { LeaveRow } from "../types/leave";
import {
  LEAVE_STATUSES,
  type LeaveStatus,
  type LeaveType,
} from "./leave-options";

/** Filter toolbar card cuti; berlaku untuk tab Table dan Calendar sekaligus. */
export type LeaveFilters = {
  /** Nama atau nomor induk pegawai. */
  query: string;
  type: LeaveType | null;
  status: LeaveStatus | null;
};

export const emptyLeaveFilters: LeaveFilters = {
  query: "",
  type: null,
  status: null,
};

export function hasLeaveFilters(filters: LeaveFilters) {
  return (
    !!filters.query.trim() || filters.type !== null || filters.status !== null
  );
}

function filterWithoutStatus(rows: readonly LeaveRow[], filters: LeaveFilters) {
  const needle = filters.query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (filters.type === null || row.type === filters.type) &&
      (!needle ||
        row.employee.name.toLowerCase().includes(needle) ||
        row.employee.code.toLowerCase().includes(needle)),
  );
}

export function filterLeaves(rows: readonly LeaveRow[], filters: LeaveFilters) {
  return filterWithoutStatus(rows, filters).filter(
    (row) => filters.status === null || row.status === filters.status,
  );
}

/** Jumlah per status (dan total) setelah pencarian dan jenis diterapkan. */
export function countByStatus(
  rows: readonly LeaveRow[],
  filters: LeaveFilters,
): Record<LeaveStatus | "all", number> {
  const base = filterWithoutStatus(rows, filters);
  const counts = { all: base.length } as Record<LeaveStatus | "all", number>;
  for (const status of LEAVE_STATUSES) {
    counts[status] = base.filter((row) => row.status === status).length;
  }
  return counts;
}
