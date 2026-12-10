"use client";

import { CrudResource } from "@/components/crud/crud-resource";
import { useEmployees } from "../hooks/use-employees";
import type { Employee } from "../types/employee";
import { employeeColumns } from "./employee-columns";
import { EMPLOYEE_BASE_PATH } from "../utils/employee-options";
import { EmployeeForm } from "./employee-form";

export function EmployeePage() {
  const { data, ready, error, reload, commit } = useEmployees();
  return (
    <CrudResource<Employee>
      title="Employee"
      pattern="page"
      pagination="advance"
      basePath={EMPLOYEE_BASE_PATH}
      rows={data}
      ready={ready}
      error={error}
      reload={reload}
      columns={employeeColumns}
      label={(row) => row.name}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      form={(props) => <EmployeeForm {...props} />}
    />
  );
}
