"use client";

import type { ReactNode } from "react";

import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { LeaveRow } from "../types/leave";
import { countByStatus, type LeaveFilters } from "../utils/leave-filter";
import {
  LEAVE_STATUSES,
  statusLabels,
  typeOptions,
  type LeaveStatus,
  type LeaveType,
} from "../utils/leave-options";

const ALL = "all";

/**
 * Toolbar filter di card cuti. Satu set filter untuk tab Table dan Calendar,
 * jadi berpindah tab tidak mengubah apa yang sedang dilihat.
 */
export function LeaveToolbar({
  rows,
  ready,
  value,
  onValueChange,
  end,
}: {
  rows: readonly LeaveRow[];
  ready: boolean;
  value: LeaveFilters;
  onValueChange: (value: LeaveFilters) => void;
  /** Isi di ujung kanan baris, mis. tab Table/Calendar. */
  end?: ReactNode;
}) {
  const counts = countByStatus(rows, value);
  const options = [
    { value: ALL, label: "All" },
    ...LEAVE_STATUSES.map((status) => ({
      value: status,
      label: statusLabels[status],
    })),
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchFilter
        defaultValue={value.query}
        onValueChange={(query) => onValueChange({ ...value, query })}
        placeholder="Search name or ID..."
        className="w-full sm:w-auto sm:max-w-64 sm:min-w-44 sm:flex-1"
      />
      <SelectFilter
        options={typeOptions}
        value={value.type}
        onValueChange={(type) =>
          onValueChange({ ...value, type: type as LeaveType | null })
        }
        placeholder="Leave type"
        className="w-full sm:w-44"
      />
      {/* Toggle status bisa digulir menyamping di layar sempit. */}
      <div className="-mx-1 max-w-full overflow-x-auto px-1">
        <ToggleGroup
          aria-label="Leave status"
          variant="outline"
          spacing={0}
          value={[value.status ?? ALL]}
          onValueChange={(values) => {
            // Klik ulang item aktif mengosongkan pilihan; abaikan agar selalu ada satu.
            const next = values[0];
            if (next === undefined) return;
            onValueChange({
              ...value,
              status: next === ALL ? null : (next as LeaveStatus),
            });
          }}
        >
          {options.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="gap-1.5 aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
            >
              {option.label}
              {ready && (
                <Badge
                  variant="secondary"
                  className="h-4.5 min-w-5 px-1.5 tabular-nums in-aria-pressed:bg-background"
                >
                  {counts[option.value]}
                </Badge>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {end && <div className="max-sm:order-first sm:ml-auto">{end}</div>}
    </div>
  );
}
