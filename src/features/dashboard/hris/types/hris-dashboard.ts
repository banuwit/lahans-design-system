import type { LeaveRow } from "@/features/leave/types/leave";

export type KpiDelta = {
  value: string;
  direction: "up" | "down" | "flat";
  sentiment: "good" | "bad" | "neutral";
};

export type Kpi = {
  label: string;
  value: string;
  delta?: KpiDelta;
  /** Short text after the delta, e.g. "vs 10-day average". */
  context?: string;
  /** 0–1; draws a thin meter under the value. */
  progress?: number;
};

/** Headcount per attendance status; `total` is everyone expected that day. */
export type AttendanceTally = {
  onTime: number;
  late: number;
  absent: number;
  leave: number;
  total: number;
};

export type AttendanceDay = AttendanceTally & {
  /** `yyyy-MM-dd`. */
  date: string;
};

export type BranchAttendance = AttendanceTally & {
  label: string;
};

/** An employee with repeated late arrivals or absences in the period. */
export type WatchlistRow = {
  id: string;
  name: string;
  position: string;
  department: string;
  late: number;
  absent: number;
};

export type MixDimension = "division" | "branch" | "grade";

/** Active headcount of one group, split by employment type. */
export type MixRow = {
  label: string;
  tetap: number;
  kontrak: number;
  magang: number;
  total: number;
};

export type HiringYear = {
  year: string;
  hires: number;
};

export type PendingLeave = LeaveRow & {
  /** Whole days since the request was submitted. */
  waitingDays: number;
};
