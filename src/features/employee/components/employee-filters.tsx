"use client";

import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { DateRangeFilter } from "@/components/filter/date-range-filter";
import { dateRangePresets } from "@/components/filter/date-range-presets";
import { SelectFilter } from "@/components/filter/select-filter";
import { Button } from "@/components/ui/button";

import type { Employee } from "../types/employee";
import type { EmployeeFilters } from "../utils/employee-filter";
import {
  branchFilterOptions,
  divisionFilterOptions,
  employmentTypeFilterOptions,
  positionFilterOptions,
} from "../utils/employee-filter-options";
import { departmentOptions } from "../utils/employee-options";

/**
 * Filter tambahan daftar pegawai, tampil di section "more filters" di bawah toolbar.
 * Halaman ini sekaligus contoh varian filter di `components/filter`: tiap filter
 * memakai varian yang berbeda (lihat komentar di tiap filter). Varian yang sudah
 * dicontohkan halaman Sales Invoice (`toolbar` config: `searches`, `facets` single
 * dan multi dengan apply mode) tidak diulang di sini. Status aktif/tidak aktif ada
 * di toggle group toolbar (`EmployeeStatusToggle`).
 */
export function EmployeeFilterBar({
  rows,
  value,
  onValueChange,
}: {
  rows: readonly Employee[];
  value: EmployeeFilters;
  onValueChange: (value: EmployeeFilters) => void;
}) {

  const set = <K extends keyof EmployeeFilters>(
    key: K,
    next: EmployeeFilters[K],
  ) => onValueChange({ ...value, [key]: next });

  // Departemen yang tampil mengikuti divisi terpilih.
  const departments = value.division
    ? departmentOptions.filter((option) => option.parent === value.division)
    : departmentOptions;
  const allBranchesPicked = value.branches.length === branchFilterOptions.length;

  return (
    <>
      {/* SelectFilter: satu pilihan tanpa pencarian; ada opsi `disabled`. */}
      <SelectFilter
        options={employmentTypeFilterOptions}
        value={value.employmentType}
        onValueChange={(next) => set("employmentType", next)}
        placeholder="Employment"
      />
      {/* ComboboxFilter input + single: opsi dengan `description` (divisi) dan
          `keywords` (departemen ikut dicari). */}
      <ComboboxFilter
        options={positionFilterOptions(rows)}
        value={value.position}
        onValueChange={(next) => set("position", next)}
        placeholder="Search position..."
        emptyMessage="No position found."
        className="w-52"
      />
      {/* ComboboxFilter popup + single: opsi tampil sebagai badge berwarna (`tone`). */}
      <ComboboxFilter
        trigger="popup"
        options={divisionFilterOptions}
        value={value.division}
        onValueChange={(next) =>
          onValueChange({
            ...value,
            division: next,
            // Buang departemen yang bukan bagian divisi baru.
            departments: next
              ? value.departments.filter((department) =>
                  departmentOptions.some(
                    (option) =>
                      option.value === department && option.parent === next,
                  ),
                )
              : value.departments,
          })
        }
        placeholder="Division"
        searchPlaceholder="Search division..."
        emptyMessage="No division found."
      />
      {/* ComboboxFilter popup + multiple: tombol dengan badge jumlah; opsi bergantung pada Division. */}
      <ComboboxFilter
        multiple
        trigger="popup"
        options={departments}
        value={value.departments}
        onValueChange={(next) => set("departments", next)}
        placeholder="Department"
        searchPlaceholder="Search department..."
        emptyMessage="No department found."
      />
      {/* ComboboxFilter input + multiple: pilihan tampil sebagai chips,
          dan baris `footer` di bawah daftar. */}
      <ComboboxFilter
        multiple
        options={branchFilterOptions}
        value={value.branches}
        onValueChange={(next) => set("branches", next)}
        placeholder="Search branch..."
        emptyMessage="No branch found."
        className="w-72"
        footer={
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            // Jangan ambil fokus dari kotak pencarian, supaya daftar tetap terbuka.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() =>
              set(
                "branches",
                allBranchesPicked ? [] : branchFilterOptions.map((option) => option.value),
              )
            }
          >
            {allBranchesPicked ? "Clear selection" : "Select all branches"}
          </Button>
        }
      />
      {/* DateRangeFilter: rentang tanggal dengan preset. */}
      <DateRangeFilter
        value={value.joinDate}
        onValueChange={(next) => set("joinDate", next)}
        placeholder="Join date"
        presets={dateRangePresets(new Date())}
      />
    </>
  );
}
