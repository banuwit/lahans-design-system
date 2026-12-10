import type { AttendanceRecord } from "@/features/attendance/types/attendance";
import type { Employee } from "@/features/employee/types/employee";
import {
  EMPLOYEE_GRADES,
  branchLabels,
  divisionLabels,
  gradeLabels,
} from "@/features/employee/utils/employee-options";
import type { LeaveRow } from "@/features/leave/types/leave";

import type {
  AttendanceTally,
  BranchAttendance,
  HiringYear,
  MixDimension,
  MixRow,
  PendingLeave,
  WatchlistRow,
} from "../types/hris-dashboard";
import { daysBetween, shiftDate, toDate } from "./format";

export const NO_BRANCH_LABEL = "No branch yet";

/** Batas watchlist dalam satu periode: terlambat ≥ 4 kali atau mangkir ≥ 3 kali. */
export const WATCHLIST_LATE = 4;
export const WATCHLIST_ABSENT = 3;

/** `count` hari kerja (Senin–Jumat) terakhir sampai `today`, urut lama → baru. */
export function recentWorkdays(today: string, count: number) {
  const dates: string[] = [];
  for (let date = today; dates.length < count; date = shiftDate(date, -1)) {
    const weekday = toDate(date).getDay();
    if (weekday !== 0 && weekday !== 6) dates.unshift(date);
  }
  return dates;
}

export const isWorkday = (date: string) => {
  const weekday = toDate(date).getDay();
  return weekday !== 0 && weekday !== 6;
};

export function tallyAttendance(records: readonly AttendanceRecord[]): AttendanceTally {
  const tally: AttendanceTally = { onTime: 0, late: 0, absent: 0, leave: 0, total: records.length };
  for (const record of records) {
    if (record.status === "on-time") tally.onTime += 1;
    else tally[record.status] += 1;
  }
  return tally;
}

export const checkedIn = (tally: AttendanceTally) => tally.onTime + tally.late;

export const checkInRate = (tally: AttendanceTally) =>
  tally.total ? checkedIn(tally) / tally.total : 0;

/** Absensi per cabang pada satu hari, tingkat check-in terendah dulu. */
export function attendanceByBranch(records: readonly AttendanceRecord[]): BranchAttendance[] {
  const groups = new Map<string, AttendanceRecord[]>();
  for (const record of records) {
    const group = groups.get(record.employee.branch) ?? [];
    group.push(record);
    groups.set(record.employee.branch, group);
  }
  return [...groups]
    .map(([label, group]) => ({ label, ...tallyAttendance(group) }))
    .sort((a, b) => checkInRate(a) - checkInRate(b) || b.total - a.total);
}

/** Pegawai yang berulang kali terlambat atau mangkir dalam periode, terberat dulu. */
export function attendanceWatchlist(
  days: readonly (readonly AttendanceRecord[])[],
): WatchlistRow[] {
  const rows = new Map<string, WatchlistRow>();
  for (const records of days) {
    for (const record of records) {
      if (record.status !== "late" && record.status !== "absent") continue;
      const row = rows.get(record.employee.id) ?? {
        id: record.employee.id,
        name: record.employee.name,
        position: record.employee.position,
        department: record.employee.department,
        late: 0,
        absent: 0,
      };
      row[record.status] += 1;
      rows.set(row.id, row);
    }
  }
  // Mangkir dihitung dua kali terlambat agar absen tanpa kabar naik ke atas.
  const weight = (row: WatchlistRow) => row.absent * 2 + row.late;
  return [...rows.values()]
    .filter((row) => row.late >= WATCHLIST_LATE || row.absent >= WATCHLIST_ABSENT)
    .sort((a, b) => weight(b) - weight(a) || a.name.localeCompare(b.name));
}

const gradeOrder = EMPLOYEE_GRADES.map((grade) => gradeLabels[grade]);

/**
 * Jumlah pegawai aktif per kelompok, dipecah menurut jenis kepegawaian. Divisi
 * dan cabang urut dari yang terbesar; grade mengikuti jenjang jabatan.
 */
export function workforceMix(active: readonly Employee[], dimension: MixDimension): MixRow[] {
  const rows = new Map<string, MixRow>();
  for (const employee of active) {
    const label =
      dimension === "division"
        ? divisionLabels[employee.division]
        : dimension === "grade"
          ? gradeLabels[employee.grade]
          : employee.branch
            ? branchLabels[employee.branch]
            : NO_BRANCH_LABEL;
    const row = rows.get(label) ?? { label, tetap: 0, kontrak: 0, magang: 0, total: 0 };
    row[employee.employmentType] += 1;
    row.total += 1;
    rows.set(label, row);
  }
  const list = [...rows.values()];
  if (dimension === "grade") {
    return list.sort((a, b) => gradeOrder.indexOf(a.label) - gradeOrder.indexOf(b.label));
  }
  return list.sort(
    (a, b) =>
      Number(a.label === NO_BRANCH_LABEL) - Number(b.label === NO_BRANCH_LABEL) ||
      b.total - a.total,
  );
}

/** Pegawai aktif menurut tahun bergabung, `span` tahun terakhir sampai tahun ini. */
export function hiresByYear(active: readonly Employee[], today: string, span: number): HiringYear[] {
  const thisYear = Number(today.slice(0, 4));
  return Array.from({ length: span }, (_, index) => {
    const year = `${thisYear - span + 1 + index}`;
    return {
      year,
      hires: active.filter((employee) => employee.joinDate.startsWith(year)).length,
    };
  });
}

/** Masa kerja pegawai aktif: median (tahun) dan jumlah yang belum setahun. */
export function tenureStats(active: readonly Employee[], today: string) {
  const years = active
    .map((employee) => daysBetween(employee.joinDate, today) / 365.25)
    .sort((a, b) => a - b);
  const middle = Math.floor(years.length / 2);
  const median =
    years.length === 0
      ? 0
      : years.length % 2
        ? (years[middle] ?? 0)
        : ((years[middle - 1] ?? 0) + (years[middle] ?? 0)) / 2;
  return { median, underOneYear: years.filter((value) => value < 1).length };
}

/** Pegawai aktif yang bergabung dalam `days` hari terakhir, terbaru dulu. */
export function newJoiners(active: readonly Employee[], today: string, days: number) {
  const since = shiftDate(today, -days);
  return active
    .filter((employee) => employee.joinDate > since && employee.joinDate <= today)
    .sort((a, b) => b.joinDate.localeCompare(a.joinDate));
}

/** Pengajuan cuti yang menunggu keputusan, yang paling lama menunggu dulu. */
export function pendingLeaves(rows: readonly LeaveRow[], today: string): PendingLeave[] {
  return rows
    .filter((row) => row.status === "pending")
    .map((row) => ({
      ...row,
      waitingDays: Math.max(daysBetween(row.createdAt.slice(0, 10), today), 0),
    }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

