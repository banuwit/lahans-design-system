import type { PayrollRow } from "../types/payroll";
import { periodLabel } from "./payroll-format";

export type PayrollStatusFilter = "all" | "inactive" | "active";

export type PayrollFilters = {
  query: string;
  /** `yyyy`; kosong = semua tahun. */
  year: string;
  /** `01`–`12`; kosong = semua bulan. */
  month: string;
  status: PayrollStatusFilter;
  /** Hanya penggajian yang punya slip disesuaikan manual. */
  adjustedOnly: boolean;
};

export const emptyPayrollFilters: PayrollFilters = {
  query: "",
  year: "",
  month: "",
  status: "all",
  adjustedOnly: false,
};

export const hasPayrollFilters = (filters: PayrollFilters) =>
  !!filters.query.trim() ||
  !!filters.year ||
  !!filters.month ||
  filters.status !== "all" ||
  filters.adjustedOnly;

/** Semua filter kecuali status, agar hitungan per status ikut filter lain. */
function matchesOthers(row: PayrollRow, filters: PayrollFilters) {
  const query = filters.query.trim().toLowerCase();
  return (
    (!query ||
      [row.title, row.id, periodLabel(row.id)].some((text) =>
        text.toLowerCase().includes(query),
      )) &&
    (!filters.year || row.id.startsWith(filters.year)) &&
    (!filters.month || row.id.endsWith(filters.month)) &&
    (!filters.adjustedOnly || row.adjustedSlips > 0)
  );
}

const matchesStatus = (row: PayrollRow, status: PayrollStatusFilter) =>
  status === "all" || (status === "active") === row.active;

export const filterPayroll = (rows: readonly PayrollRow[], filters: PayrollFilters) =>
  rows.filter((row) => matchesOthers(row, filters) && matchesStatus(row, filters.status));

export function countByStatus(rows: readonly PayrollRow[], filters: PayrollFilters) {
  const base = rows.filter((row) => matchesOthers(row, filters));
  return {
    all: base.length,
    inactive: base.filter((row) => !row.active).length,
    active: base.filter((row) => row.active).length,
  };
}
