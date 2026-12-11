"use client";

import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { Checkbox } from "@/components/ui/checkbox";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PayrollRow } from "../types/payroll";
import type {
  PayrollFilters,
  PayrollStatusFilter,
} from "../utils/payroll-filter";
import { MONTH_LABELS } from "../utils/payroll-options";

const statusOptions: { value: PayrollStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const monthOptions = MONTH_LABELS.map((label, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label,
}));

/** Toolbar filter daftar penggajian: cari, tahun, bulan, status, kondisi. */
export function PayrollToolbar({
  rows,
  value,
  onValueChange,
}: {
  rows: readonly PayrollRow[];
  value: PayrollFilters;
  onValueChange: (value: PayrollFilters) => void;
}) {
  const yearOptions = [...new Set(rows.map((row) => row.id.slice(0, 4)))].map(
    (year) => ({ value: year, label: year }),
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchFilter
        defaultValue={value.query}
        onValueChange={(query) => onValueChange({ ...value, query })}
        placeholder="Search by title or month..."
        className="w-full sm:w-auto sm:max-w-72 sm:min-w-52 sm:flex-1"
      />
      <SelectFilter
        placeholder="Year"
        options={yearOptions}
        value={value.year || null}
        onValueChange={(year) => onValueChange({ ...value, year: year ?? "" })}
      />
      <SelectFilter
        placeholder="Month"
        options={monthOptions}
        value={value.month || null}
        onValueChange={(month) =>
          onValueChange({ ...value, month: month ?? "" })
        }
      />
      <ToggleGroup
        aria-label="Payroll status"
        variant="outline"
        spacing={0}
        value={[value.status]}
        onValueChange={(values) => {
          // Klik ulang item aktif mengosongkan pilihan; abaikan agar selalu ada satu.
          const next = values[0];
          if (next !== undefined)
            onValueChange({ ...value, status: next as PayrollStatusFilter });
        }}
      >
        {statusOptions.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={value.adjustedOnly}
          onCheckedChange={(checked) =>
            onValueChange({ ...value, adjustedOnly: checked === true })
          }
        />
        Has adjusted payslips
      </label>
    </div>
  );
}
