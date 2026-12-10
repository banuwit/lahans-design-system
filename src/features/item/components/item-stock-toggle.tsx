"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { STOCK_STATUSES, stockLabels } from "../utils/item-format";

const ALL = "all";

const options = [
  { value: ALL, label: "All Stock" },
  ...STOCK_STATUSES.map((stock) => ({ value: stock, label: stockLabels[stock] })),
];

/** Toggle group status stok di toolbar tabel: All Stock / Tersedia / Stok menipis / Habis. */
export function ItemStockToggle({
  value,
  onValueChange,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <ToggleGroup
      aria-label="Stock status"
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
