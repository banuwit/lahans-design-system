"use client";

import { useMemo, useState } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useCustomerTypes } from "../hooks/use-customer-types";
import type { CustomerType } from "../types/type";
import { MasterStatusToggle } from "@/components/master-status-toggle";
import { MasterSummary } from "@/components/master-summary";
import { statusOptions } from "../utils/type-options";
import { createCustomerTypeColumns } from "./type-columns";
import { CustomerTypeDataActions } from "./type-data-actions";
import { CustomerTypeForm } from "./type-form";

/** Tab Type di halaman Customer. `customerCount`: jumlah customer per id type. */
export function CustomerTypeTab({ customerCount }: { customerCount: (id: string) => number }) {
  const { data, ready, error, reload, commit } = useCustomerTypes();
  const [status, setStatus] = useState<string | null>(null);
  const rows = status ? data.filter((row) => row.status === status) : data;
  const columns = useMemo(() => createCustomerTypeColumns(customerCount), [customerCount]);
  return (
    <CrudResource<CustomerType>
      embedded
      pinActions={false}
      title="Type"
      pattern="dialog"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      rowActions="buttons"
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <CustomerTypeDataActions data={data} rows={rows} ready={ready} commit={commit} />
      }
      summary={
        <MasterSummary
          label="Type summary"
          plural="types"
          usedByNoun="customers"
          rows={data}
          usageOf={customerCount}
          ready={ready}
        />
      }
      filterSlot={
        <MasterStatusToggle
          label="Type status"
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
      form={(props) => <CustomerTypeForm {...props} />}
    />
  );
}
