"use client";

import { useMemo } from "react";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import { useToday } from "@/hooks/use-today";
import type { AttendanceRecord } from "../types/attendance";
import { generateAttendance } from "../utils/attendance-generator";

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
