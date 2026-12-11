"use client";

import { useMemo, useState, type ReactNode } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useItemRefs } from "../hooks/use-item-refs";
import { useItems } from "../hooks/use-items";
import type { Item } from "../types/item";
import {
  countItemFilters,
  countMoreItemFilters,
  emptyItemFilters,
  filterItems,
} from "../utils/item-filter";
import { ITEM_BASE_PATH } from "../utils/item-options";
import { createItemColumns } from "./item-columns";
import { ItemDataActions } from "./item-data-actions";
import { ItemMoreFilters } from "./item-filters";
import { ItemForm } from "./item-form";
import { ItemStockToggle } from "./item-stock-toggle";

/** Tab Item di halaman Item: CRUD barang (tanpa KPI). */
export function ItemTab({ header }: { header: ReactNode }) {
  const { data, ready, error, reload, commit } = useItems();
  const refs = useItemRefs();
  const [filters, setFilters] = useState(emptyItemFilters);
  const filtersActive = countItemFilters(filters) > 0;
  const rows = filtersActive ? filterItems(data, filters) : data;
  const columns = useMemo(() => createItemColumns(refs), [refs]);
  return (
    <CrudResource<Item>
      embedded
      pinActions={false}
      cardHeader={header}
      title="Item"
      pattern="page"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      rowActions="buttons"
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <ItemDataActions data={data} rows={rows} ready={ready} commit={commit} refs={refs} />
      }
      filterSlot={
        <ItemStockToggle
          value={filters.stock}
          onValueChange={(stock) => setFilters({ ...filters, stock })}
        />
      }
      moreFilters={
        <ItemMoreFilters
          value={filters}
          onValueChange={setFilters}
          brandOptions={refs.brandOptions}
          categoryOptions={refs.categoryOptions}
        />
      }
      moreFiltersActive={countMoreItemFilters(filters)}
      filtersActive={filtersActive}
      basePath={ITEM_BASE_PATH}
      rows={rows}
      ready={ready}
      error={error}
      reload={reload}
      columns={columns}
      label={(row) => row.name}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      form={(props) => (
        <ItemForm
          {...props}
          brandOptions={refs.brandOptions}
          categoryOptions={refs.categoryOptions}
        />
      )}
    />
  );
}
