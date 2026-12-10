"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { CUSTOMER_STATUSES, statusLabels } from "../utils/customer-options";

const ALL = "all";

const options = [
  { value: ALL, label: "All Status" },
  ...CUSTOMER_STATUSES.map((status) => ({ value: status, label: statusLabels[status] })),
];

/** Toggle group status customer di toolbar tabel: All Status / Active / Inactive. */
export function CustomerStatusToggle({
  value,
  onValueChange,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <ToggleGroup
      aria-label="Customer status"
      variant="outline"
      spacing={0}
      value={[value ?? ALL]}
      onValueChange={(values) => {
        // Klik ulang item yang aktif mengosongkan pilihan; abaikan agar selalu ada satu.
        const next = values[0];
        if (next === undefined) return;
        onValueChange(next === ALL ? null : String(next));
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
  );
}
