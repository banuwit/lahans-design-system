"use client";

import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import type { ItemFilters } from "../utils/item-filter";
import type { ItemRefs } from "../hooks/use-item-refs";
import { statusOptions, unitOptions } from "../utils/item-options";

/** Filter di baris "more filters" yang dibuka/ditutup tombol filter di toolbar. */
export function ItemMoreFilters({
  value,
  onValueChange,
  categoryOptions,
  brandOptions,
}: {
  value: ItemFilters;
  onValueChange: (value: ItemFilters) => void;
} & Pick<ItemRefs, "categoryOptions" | "brandOptions">) {
  const set = <K extends keyof ItemFilters>(key: K, next: ItemFilters[K]) =>
    onValueChange({ ...value, [key]: next });
  return (
    <>
      <SelectFilter
        options={statusOptions}
        value={value.status}
        onValueChange={(next) => set("status", next)}
        placeholder="Status"
      />
      <ComboboxFilter
        multiple
        trigger="popup"
        options={categoryOptions}
        value={value.categories}
        onValueChange={(next) => set("categories", next)}
        placeholder="Category"
        searchPlaceholder="Search category..."
        emptyMessage="No category found."
      />
      <ComboboxFilter
        multiple
        trigger="popup"
        options={brandOptions}
        value={value.brands}
        onValueChange={(next) => set("brands", next)}
        placeholder="Brand"
        searchPlaceholder="Search brand..."
        emptyMessage="No brand found."
      />
      <SelectFilter
        options={unitOptions}
        value={value.unit}
        onValueChange={(next) => set("unit", next)}
        placeholder="Unit"
      />
    </>
  );
}
