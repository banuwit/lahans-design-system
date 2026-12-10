"use client";

import type { ReactNode } from "react";

import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { attendanceSites } from "@/mocks/attendance.mock";
import type { AttendanceStatus } from "../types/attendance";
import { ATTENDANCE_STATUSES, statusLabels } from "../utils/attendance-format";
import type { AttendanceFilters } from "../utils/attendance-filter";

const ALL = "all";

const branchOptions = Object.values(attendanceSites).map((site) => ({
  value: site.name,
  label: site.name,
}));

/** Filter cabang absensi; ditaruh di header halaman, di samping judul. */
export function AttendanceBranchFilter({
  value,
  onValueChange,
}: {
  value: string | null;
  onValueChange: (branch: string | null) => void;
}) {
  return (
    <SelectFilter
      options={branchOptions}
      value={value}
      onValueChange={onValueChange}
      placeholder="Branch"
      className="w-44"
    />
  );
}

/**
 * Toolbar filter di card absensi. Satu set filter untuk tab Map dan Table,
 * jadi berpindah tab tidak mengubah apa yang sedang dilihat.
 */
export function AttendanceToolbar({
  value,
  onValueChange,
  dateFilter,
  end,
}: {
  value: AttendanceFilters;
  onValueChange: (value: AttendanceFilters) => void;
  /** Filter tanggal, tampil setelah kotak pencarian. */
  dateFilter?: ReactNode;
  /** Isi di ujung kanan baris, mis. tab Map/Table. */
  end?: ReactNode;
}) {
  const options = [
    { value: ALL, label: "All" },
    ...ATTENDANCE_STATUSES.map((status) => ({
      value: status,
      label: statusLabels[status],
    })),
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchFilter
        defaultValue={value.query}
        onValueChange={(query) => onValueChange({ ...value, query })}
        placeholder="Search name, ID, or branch..."
        className="w-full sm:w-auto sm:max-w-64 sm:min-w-44 sm:flex-1"
      />
      {dateFilter}
      {/* Toggle status bisa digulir menyamping di layar sempit. */}
      <div className="-mx-1 max-w-full overflow-x-auto px-1">
        <ToggleGroup
          aria-label="Attendance status"
          variant="outline"
          spacing={0}
          value={[value.status ?? ALL]}
          onValueChange={(values) => {
            // Klik ulang item aktif mengosongkan pilihan; abaikan agar selalu ada satu.
            const next = values[0];
            if (next === undefined) return;
            onValueChange({
              ...value,
              status: next === ALL ? null : (next as AttendanceStatus),
            });
          }}
        >
          {options.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {end && <div className="max-sm:order-first sm:ml-auto">{end}</div>}
    </div>
  );
}
