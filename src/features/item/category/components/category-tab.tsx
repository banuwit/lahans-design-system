"use client";

import { useMemo, useState, type ReactNode } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useCategories } from "../hooks/use-categories";
import type { Category } from "../types/category";
import { MasterStatusToggle } from "@/components/master-status-toggle";
import { statusOptions } from "../utils/category-options";
import { createCategoryColumns } from "./category-columns";
import { CategoryDataActions } from "./category-data-actions";
import { CategoryForm } from "./category-form";

/** Tab Category di halaman Item. `itemCount`: jumlah item per id category. */
export function CategoryTab({
  itemCount,
  header,
}: {
  itemCount: (id: string) => number;
  /** `TabsList` halaman; tampil di dalam card, di atas toolbar. */
  header: ReactNode;
}) {
  const { data, ready, error, reload, commit } = useCategories();
  const [status, setStatus] = useState<string | null>(null);
  const rows = status ? data.filter((row) => row.status === status) : data;
  const columns = useMemo(() => createCategoryColumns(itemCount), [itemCount]);
  return (
    <CrudResource<Category>
      embedded
      pinActions={false}
      cardHeader={header}
      title="Category"
      pattern="dialog"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      rowActions="buttons"
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <CategoryDataActions data={data} rows={rows} ready={ready} commit={commit} />
      }
      filterSlot={
        <MasterStatusToggle
          label="Category status"
          options={statusOptions}
          value={status}
          onValueChange={setStatus}
        />
      }
      filtersActive={status !== null}
      rows={rows}
      ready={ready}
      error={error}
      reload={reload}
      columns={columns}
      label={(row) => row.name}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) =>
        commit({ type: "delete", id: record.id, usedBy: itemCount(record.id) })
      }
      form={(props) => <CategoryForm {...props} />}
    />
  );
}
