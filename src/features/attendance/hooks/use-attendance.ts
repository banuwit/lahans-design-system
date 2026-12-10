"use client";

import { useMemo, useSyncExternalStore } from "react";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import type { AttendanceRecord } from "../types/attendance";
import { todayIso } from "../utils/attendance-format";
import { generateAttendance } from "../utils/attendance-generator";

const noopSubscribe = () => () => {};

/**
 * Tanggal hari ini di browser pengguna. Saat prerender bernilai `""`, karena
 * "hari ini" baru diketahui di klien.
 */
export function useToday() {
  return useSyncExternalStore(noopSubscribe, () => todayIso(), () => "");
}

/** Absensi semua pegawai aktif pada `date` (`yyyy-MM-dd`). */
export function useAttendance(date: string) {
  const { data: employees, ready } = useEmployees();
  const today = useToday();
  const records = useMemo<AttendanceRecord[]>(() => {
    // Tanggal mendatang belum punya absensi; hari ini belum ada yang check-out.
    if (!date || !today || date > today) return [];
    const generated = generateAttendance(employees, date);
    return date === today
      ? generated.map((record) => ({ ...record, checkOut: null }))
      : generated;
  }, [employees, date, today]);
  return { records, ready: ready && !!date && !!today };
}
