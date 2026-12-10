"use client";

import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { DateRangeFilter } from "@/components/filter/date-range-filter";
import { dateRangePresets } from "@/components/filter/date-range-presets";
import { SelectFilter } from "@/components/filter/select-filter";
import type { CustomerRefs } from "../hooks/use-customer-refs";
import type { CustomerFilters } from "../utils/customer-filter";
import { creditOptions } from "../utils/customer-format";
import {
  branchOptions,
  regionOptions,
  salesmanOptions,
} from "../utils/customer-options";

type Props = {
  value: CustomerFilters;
  onValueChange: (value: CustomerFilters) => void;
} & Pick<CustomerRefs, "typeOptions" | "categoryOptions">;

/** Filter tambahan di baris "more filters" di bawah toolbar. */
export function CustomerMoreFilters({
  value,
  onValueChange,
  typeOptions,
  categoryOptions,
}: Props) {
  const set = <K extends keyof CustomerFilters>(key: K, next: CustomerFilters[K]) =>
    onValueChange({ ...value, [key]: next });
  return (
    <>
      <ComboboxFilter
        multiple
        trigger="popup"
        options={typeOptions}
        value={value.types}
        onValueChange={(types) => onValueChange({ ...value, types })}
        placeholder="Type"
        searchPlaceholder="Search type..."
        emptyMessage="No type found."
      />
      <ComboboxFilter
        multiple
        trigger="popup"
        options={categoryOptions}
        value={value.categories}
        onValueChange={(categories) => onValueChange({ ...value, categories })}
        placeholder="Category"
        searchPlaceholder="Search category..."
        emptyMessage="No category found."
      />
      <SelectFilter
        options={regionOptions}
        value={value.region}
        onValueChange={(next) => set("region", next)}
        placeholder="Region"
      />
      <SelectFilter
        options={creditOptions}
        value={value.credit}
        onValueChange={(next) => set("credit", next)}
        placeholder="Credit"
      />
      <ComboboxFilter
        multiple
        trigger="popup"
        options={branchOptions}
        value={value.branches}
        onValueChange={(next) => set("branches", next)}
        placeholder="Branch"
        searchPlaceholder="Search branch..."
        emptyMessage="No branch found."
      />
      <ComboboxFilter
        options={salesmanOptions}
        value={value.salesman}
        onValueChange={(next) => set("salesman", next)}
        placeholder="Search salesman..."
        emptyMessage="No salesman found."
        className="w-52"
      />
      <DateRangeFilter
        value={value.registeredAt}
        onValueChange={(next) => set("registeredAt", next)}
        placeholder="Registered date"
        presets={dateRangePresets(new Date())}
      />
    </>
  );
}
