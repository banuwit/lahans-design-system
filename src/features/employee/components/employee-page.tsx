"use client";

import { useState } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { useEmployees } from "../hooks/use-employees";
import type { Employee } from "../types/employee";
import {
  countEmployeeFilters,
  emptyEmployeeFilters,
  filterEmployees,
} from "../utils/employee-filter";
import { EMPLOYEE_BASE_PATH } from "../utils/employee-options";
import { EmployeeCard } from "./employee-card";
import { employeeColumns } from "./employee-columns";
import { EmployeeDataActions } from "./employee-data-actions";
import { EmployeeFilterBar } from "./employee-filters";
import { EmployeeForm } from "./employee-form";
import { EmployeeStatusToggle } from "./employee-status-toggle";
import { EmployeeSummary } from "./employee-summary";

export function EmployeePage() {
  const { data, ready, error, reload, commit } = useEmployees();
  const [filters, setFilters] = useState(emptyEmployeeFilters);
  const filtersActive = countEmployeeFilters(filters) > 0;
  const rows = filtersActive ? filterEmployees(data, filters) : data;
  return (
    <CrudResource<Employee>
      title="Employee"
      pattern="page"
      pagination="advance"
      searchPlaceholder="Search name..."
      pinFirstColumn
      actionsInFirstColumn
      defaultPageSize={10}
      pageSizeOptions={[10, 25, 50, 100]}
      headerActions={
        <EmployeeDataActions data={data} rows={rows} ready={ready} commit={commit} />
      }
      summary={<EmployeeSummary rows={data} ready={ready} />}
      filterSlot={
        <EmployeeStatusToggle
          value={filters.status}
          onValueChange={(status) => setFilters({ ...filters, status })}
        />
      }
      moreFilters={<EmployeeFilterBar rows={data} value={filters} onValueChange={setFilters} />}
      moreFiltersActive={countEmployeeFilters({ ...filters, status: null })}
      filtersActive={filtersActive}
      basePath={EMPLOYEE_BASE_PATH}
      rows={rows}
      ready={ready}
      error={error}
      reload={reload}
      columns={employeeColumns}
      galleryCard={(row, actions) => <EmployeeCard employee={row} actions={actions} />}
      label={(row) => row.name}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      form={(props) => <EmployeeForm {...props} />}
    />
  );
}
