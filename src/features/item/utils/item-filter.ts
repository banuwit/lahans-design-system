import type { Item } from "../types/item";
import { stockOf } from "./item-format";

export type ItemFilters = {
  stock: string | null;
  status: string | null;
  categories: string[];
  brands: string[];
  unit: string | null;
};

export const emptyItemFilters: ItemFilters = {
  stock: null,
  status: null,
  categories: [],
  brands: [],
  unit: null,
};

/** Jumlah filter aktif di baris "more filters" (stock ada di toggle toolbar). */
export function countMoreItemFilters(filters: ItemFilters) {
  return [
    filters.status !== null,
    filters.categories.length > 0,
    filters.brands.length > 0,
    filters.unit !== null,
  ].filter(Boolean).length;
}

export const countItemFilters = (filters: ItemFilters) =>
  countMoreItemFilters(filters) + (filters.stock !== null ? 1 : 0);

const is = (picked: string | null, value: string) => picked === null || picked === value;
const within = (picked: string[], value: string) =>
  picked.length === 0 || picked.includes(value);

/** Menyaring item; filter kosong (`null` / `[]`) tidak menyaring. */
export function filterItems(rows: readonly Item[], filters: ItemFilters) {
  return rows.filter(
    (row) =>
      is(filters.stock, stockOf(row)) &&
      is(filters.status, row.status) &&
      within(filters.categories, row.category) &&
      within(filters.brands, row.brand) &&
      is(filters.unit, row.unit),
  );
}
