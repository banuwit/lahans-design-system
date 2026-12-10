import type { DateRangeValue } from "@/components/filter/date-range-filter";

import type { Customer } from "../types/customer";
import { creditOf } from "./customer-format";

export type CustomerFilters = {
  status: string | null;
  types: string[];
  categories: string[];
  region: string | null;
  credit: string | null;
  branches: string[];
  salesman: string | null;
  registeredAt: DateRangeValue;
};

export const emptyCustomerFilters: CustomerFilters = {
  status: null,
  types: [],
  categories: [],
  region: null,
  credit: null,
  branches: [],
  salesman: null,
  registeredAt: null,
};

/** Jumlah filter aktif di baris "more filters" (status ada di toggle toolbar). */
export function countMoreCustomerFilters(filters: CustomerFilters) {
  return [
    filters.types.length > 0,
    filters.categories.length > 0,
    filters.region !== null,
    filters.credit !== null,
    filters.branches.length > 0,
    filters.salesman !== null,
    filters.registeredAt !== null,
  ].filter(Boolean).length;
}

export const countCustomerFilters = (filters: CustomerFilters) =>
  countMoreCustomerFilters(filters) + (filters.status !== null ? 1 : 0);

const is = (picked: string | null, value: string) => picked === null || picked === value;
const within = (picked: string[], value: string) =>
  picked.length === 0 || picked.includes(value);

/** Menyaring customer; filter kosong (`null` / `[]`) tidak menyaring. */
export function filterCustomers(rows: readonly Customer[], filters: CustomerFilters) {
  return rows.filter(
    (row) =>
      is(filters.status, row.status) &&
      within(filters.types, row.type) &&
      within(filters.categories, row.category) &&
      is(filters.region, row.region) &&
      is(filters.credit, creditOf(row)) &&
      within(filters.branches, row.branch) &&
      is(filters.salesman, row.salesman) &&
      (filters.registeredAt === null ||
        (row.registeredAt >= filters.registeredAt.from &&
          row.registeredAt <= filters.registeredAt.to)),
  );
}
