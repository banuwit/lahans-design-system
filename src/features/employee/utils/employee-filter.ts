import type { DateRangeValue } from "@/components/filter/date-range-filter";

import type { Employee } from "../types/employee";
import { NO_BRANCH } from "./employee-options";

export type EmployeeFilters = {
  status: string | null;
  employmentType: string | null;
  position: string | null;
  division: string | null;
  departments: string[];
  /** Kode cabang, atau `NO_BRANCH` untuk pegawai tanpa cabang. */
  branches: string[];
  joinDate: DateRangeValue;
};

export const emptyEmployeeFilters: EmployeeFilters = {
  status: null,
  employmentType: null,
  position: null,
  division: null,
  departments: [],
  branches: [],
  joinDate: null,
};

export function countEmployeeFilters(filters: EmployeeFilters) {
  return [
    filters.status !== null,
    filters.employmentType !== null,
    filters.position !== null,
    filters.division !== null,
    filters.departments.length > 0,
    filters.branches.length > 0,
    filters.joinDate !== null,
  ].filter(Boolean).length;
}

const is = (picked: string | null, value: string) => picked === null || picked === value;
const within = (picked: string[], value: string) =>
  picked.length === 0 || picked.includes(value);

/** Menyaring pegawai; filter kosong (`null` / `[]`) tidak menyaring. */
export function filterEmployees(rows: readonly Employee[], filters: EmployeeFilters) {
  return rows.filter(
    (row) =>
      is(filters.status, row.status) &&
      is(filters.employmentType, row.employmentType) &&
      is(filters.position, row.position) &&
      is(filters.division, row.division) &&
      within(filters.departments, row.department) &&
      within(filters.branches, row.branch || NO_BRANCH) &&
      (filters.joinDate === null ||
        (row.joinDate >= filters.joinDate.from && row.joinDate <= filters.joinDate.to)),
  );
}
