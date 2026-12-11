"use client";

import { useMemo, useState, type ReactNode } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useBrands } from "../hooks/use-brands";
import type { Brand } from "../types/brand";
import { MasterStatusToggle } from "@/components/master-status-toggle";
import { statusOptions } from "../utils/brand-options";
import { createBrandColumns } from "./brand-columns";
import { BrandDataActions } from "./brand-data-actions";
import { BrandForm } from "./brand-form";

/** Tab Brand di halaman Item. `itemCount`: jumlah item per id brand. */
export function BrandTab({
  itemCount,
  header,
}: {
  itemCount: (id: string) => number;
  /** `TabsList` halaman; tampil di dalam card, di atas toolbar. */
  header: ReactNode;
}) {
  const { data, ready, error, reload, commit } = useBrands();
  const [status, setStatus] = useState<string | null>(null);
  const rows = status ? data.filter((row) => row.status === status) : data;
  const columns = useMemo(() => createBrandColumns(itemCount), [itemCount]);
  return (
    <CrudResource<Brand>
      embedded
      pinActions={false}
      cardHeader={header}
      title="Brand"
      pattern="dialog"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      rowActions="buttons"
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <BrandDataActions data={data} rows={rows} ready={ready} commit={commit} />
      }
      filterSlot={
        <MasterStatusToggle
          label="Brand status"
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
      form={(props) => <BrandForm {...props} />}
    />
  );
}
