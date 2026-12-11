"use client";

import { useMemo, useState } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useCustomerCategories } from "../hooks/use-customer-categories";
import type { CustomerCategory } from "../types/category";
import { MasterStatusToggle } from "@/components/master-status-toggle";
import { MasterSummary } from "@/components/master-summary";
import { statusOptions } from "../utils/category-options";
import { createCustomerCategoryColumns } from "./category-columns";
import { CustomerCategoryDataActions } from "./category-data-actions";
import { CustomerCategoryForm } from "./category-form";

/** Tab Category di halaman Customer. `customerCount`: jumlah customer per id category. */
export function CustomerCategoryTab({ customerCount }: { customerCount: (id: string) => number }) {
  const { data, ready, error, reload, commit } = useCustomerCategories();
  const [status, setStatus] = useState<string | null>(null);
  const rows = status ? data.filter((row) => row.status === status) : data;
  const columns = useMemo(() => createCustomerCategoryColumns(customerCount), [customerCount]);
  return (
    <CrudResource<CustomerCategory>
      embedded
      pinActions={false}
      title="Category"
      pattern="dialog"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      rowActions="buttons"
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <CustomerCategoryDataActions data={data} rows={rows} ready={ready} commit={commit} />
      }
      summary={
        <MasterSummary
          label="Category summary"
          plural="categories"
          usedByNoun="customers"
          rows={data}
          usageOf={customerCount}
          ready={ready}
        />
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
        commit({ type: "delete", id: record.id, usedBy: customerCount(record.id) })
      }
      form={(props) => <CustomerCategoryForm {...props} />}
    />
  );
}
