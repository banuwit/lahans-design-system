"use client";

import { useAttendance } from "@/features/attendance/hooks/use-attendance";
import { generateAttendance } from "@/features/attendance/utils/attendance-generator";
import { useEmployees } from "@/features/employee/hooks/use-employees";
import { useLeaves } from "@/features/leave/hooks/use-leaves";

import type { AttendanceDay, Kpi } from "../types/hris-dashboard";
import { formatPercent, plural } from "../utils/format";
import {
  attendanceByBranch,
  attendanceWatchlist,
  checkInRate,
  checkedIn,
  hiresByYear,
  isWorkday,
  newJoiners,
  pendingLeaves,
  recentWorkdays,
  tallyAttendance,
  tenureStats,
  workforceMix,
} from "../utils/hris-data";
import { AttendanceByBranch } from "./attendance-by-branch";
import { AttendanceTrend } from "./attendance-trend";
import { AttendanceWatchlist } from "./attendance-watchlist";
import { HiringByYear } from "./hiring-by-year";
import { KpiStrip } from "@/components/kpi-strip";
import { LeavePanel } from "./leave-panel";
import { WorkforceMix } from "./workforce-mix";

/** Hari kerja yang dibandingkan di tren absensi dan watchlist. */
const PERIOD_DAYS = 10;
const JOINER_DAYS = 90;
const HIRING_YEARS = 8;

/**
 * Isi dashboard HRIS. Membaca lewat hook tiap modul (Employee, Attendance,
 * Leave, Pengumuman), jadi angkanya sama dengan halaman modul dan ikut berubah
 * saat data di sana diubah. `today` = `yyyy-MM-dd` dari browser.
 */
export function HrisDashboardContent({ today }: { today: string }) {
  const { data: employees } = useEmployees();
  const { rows: leaves } = useLeaves();
  const { records: todayRecords } = useAttendance(today);

  const active = employees.filter((employee) => employee.status === "active");

  // Riwayat absensi belum punya API; dibangkitkan per tanggal seperti di modul Attendance.
  const workdays = recentWorkdays(today, PERIOD_DAYS);
  const history = workdays.map((date) =>
    date === today ? todayRecords : generateAttendance(employees, date),
  );
  const days: AttendanceDay[] = workdays.map((date, index) => ({
    date,
    ...tallyAttendance(history[index] ?? []),
  }));
  const todayTally = tallyAttendance(todayRecords);
  const todayRate = checkInRate(todayTally);
  const averageRate = days.reduce((sum, day) => sum + checkInRate(day), 0) / (days.length || 1);
  const workdayToday = isWorkday(today);

  const watchlist = attendanceWatchlist(history);
  const pending = pendingLeaves(leaves, today);
  const joiners = newJoiners(active, today, JOINER_DAYS);
  const tenure = tenureStats(active, today);
  const oldestPending = pending[0];

  const rateGap = todayRate - averageRate;
  const kpis: Kpi[] = [
    {
      label: "Active workforce",
      value: `${active.length}`,
      context: `of ${employees.length} on record, ${employees.length - active.length} inactive`,
    },
    {
      label: "Checked in today",
      value: formatPercent(todayRate),
      progress: todayRate,
      delta:
        workdayToday
          ? {
              value: `${Math.abs(Math.round(rateGap * 100))} pts`,
              direction: rateGap > 0.005 ? "up" : rateGap < -0.005 ? "down" : "flat",
              sentiment: rateGap >= 0 ? "good" : "bad",
            }
          : undefined,
      context: `${workdayToday ? `vs ${PERIOD_DAYS}-day average, ` : ""}${checkedIn(todayTally)} of ${todayTally.total}`,
    },
    {
      label: "Leave to review",
      value: `${pending.length}`,
      context: oldestPending
        ? `oldest waiting ${plural(oldestPending.waitingDays, "day")}`
        : "nothing waiting",
    },
    {
      label: "New joiners",
      value: `${joiners.length}`,
      context: `in the last ${JOINER_DAYS} days`,
    },
  ];

  return (
    <>
      <KpiStrip items={kpis} />

      <div className="grid min-w-0 gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <AttendanceTrend days={days} />
        </div>
        <AttendanceByBranch rows={attendanceByBranch(todayRecords)} />
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AttendanceWatchlist rows={watchlist} />
        <LeavePanel pending={pending} />
        <div className="min-w-0 md:col-span-2 xl:col-span-1">
          <HiringByYear
            years={hiresByYear(active, today, HIRING_YEARS)}
            activeCount={active.length}
            medianTenure={tenure.median}
            underOneYear={tenure.underOneYear}
          />
        </div>
      </div>

      <WorkforceMix
        activeCount={active.length}
        data={{
          division: workforceMix(active, "division"),
          branch: workforceMix(active, "branch"),
          grade: workforceMix(active, "grade"),
        }}
      />
    </>
  );
}
