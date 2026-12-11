"use client";

import { useMemo, useState } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useCustomerRefs } from "../hooks/use-customer-refs";
import { useCustomers } from "../hooks/use-customers";
import type { Customer } from "../types/customer";
import {
  countCustomerFilters,
  countMoreCustomerFilters,
  emptyCustomerFilters,
  filterCustomers,
} from "../utils/customer-filter";
import { CUSTOMER_BASE_PATH } from "../utils/customer-options";
import { createCustomerColumns } from "./customer-columns";
import { CustomerMoreFilters } from "./customer-filters";
import { CustomerDataActions } from "./customer-data-actions";
import { CustomerForm } from "./customer-form";
import { CustomerRowMenuItems } from "./customer-row-menu-items";
import { CustomerStatusToggle } from "./customer-status-toggle";
import { CustomerSummary } from "./customer-summary";

/** Tab Customer di halaman Customer: KPI + CRUD customer. */
export function CustomerTab() {
  const { data, ready, error, reload, commit } = useCustomers();
  const refs = useCustomerRefs();
  const columns = useMemo(() => createCustomerColumns(refs), [refs]);
  const [filters, setFilters] = useState(emptyCustomerFilters);
  const filtersActive = countCustomerFilters(filters) > 0;
  const rows = filtersActive ? filterCustomers(data, filters) : data;
  return (
    <CrudResource<Customer>
      embedded
      pinActions={false}
      title="Customer"
      pattern="page"
      pagination="advance"
      searchPlaceholder="Search name or code..."
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <CustomerDataActions data={data} rows={rows} ready={ready} commit={commit} refs={refs} />
      }
      summary={<CustomerSummary rows={data} ready={ready} />}
      filterSlot={
        <CustomerStatusToggle
          value={filters.status}
          onValueChange={(status) => setFilters({ ...filters, status })}
        />
      }
      moreFilters={
        <CustomerMoreFilters
          value={filters}
          onValueChange={setFilters}
          typeOptions={refs.typeOptions}
          categoryOptions={refs.categoryOptions}
        />
      }
      moreFiltersActive={countMoreCustomerFilters(filters)}
      filtersActive={filtersActive}
      basePath={CUSTOMER_BASE_PATH}
      rows={rows}
      ready={ready}
      error={error}
      reload={reload}
      columns={columns}
      rowMenuItems={(row) => <CustomerRowMenuItems customer={row} commit={commit} />}
      label={(row) => row.name}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      form={(props) => (
        <CustomerForm
          {...props}
          typeOptions={refs.typeOptions}
          categoryOptions={refs.categoryOptions}
        />
      )}
    />
  );
}
