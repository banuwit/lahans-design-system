"use client";

import {
  CrudForm,
  type CrudField,
  type CrudFormProps,
} from "@/components/crud/crud-form";
import { employeeSchema } from "../schemas/employee.schema";
import type { Employee } from "../types/employee";
import {
  branchOptions,
  departmentOptions,
  divisionOptions,
  employmentTypeOptions,
  gradeOptions,
  statusOptions,
} from "../utils/employee-options";

const fields: CrudField<Employee>[] = [
  {
    name: "employeeId",
    label: "Employee ID",
    required: true,
    placeholder: "LMN-0001",
    section: "Identity",
  },
  { name: "name", label: "Full name", required: true, placeholder: "Employee name" },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "nama@lahanniaga.com",
  },
  {
    name: "phone",
    label: "Phone",
    placeholder: "081234567890",
    description: "Optional.",
  },
  {
    name: "position",
    label: "Position",
    required: true,
    placeholder: "HR Supervisor",
    section: "Placement",
  },
  {
    name: "branch",
    label: "Branch",
    type: "select",
    options: branchOptions,
    emptyLabel: "No branch yet",
    description: "Leave empty if the employee isn’t placed yet.",
  },
  {
    name: "division",
    label: "Division",
    type: "select",
    required: true,
    options: divisionOptions,
  },
  {
    name: "department",
    label: "Department",
    type: "select",
    required: true,
    options: departmentOptions,
    dependsOn: "division",
  },
  {
    name: "employmentType",
    section: "Employment",
    label: "Employment type",
    type: "select",
    required: true,
    options: employmentTypeOptions,
  },
  {
    name: "grade",
    label: "Grade",
    type: "select",
    required: true,
    options: gradeOptions,
  },
  { name: "joinDate", label: "Join date", type: "date", required: true },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: statusOptions,
  },
];

export function EmployeeForm(props: CrudFormProps<Employee>) {
  return (
    <CrudForm
      {...props}
      schema={employeeSchema}
      fields={fields}
      submitLabel="Save employee"
      fieldsClassName="grid gap-4 sm:grid-cols-2"
      defaults={{
        employeeId: "",
        name: "",
        email: "",
        phone: "",
        position: "",
        branch: "",
        division: "human-capital",
        department: "hcga",
        employmentType: "kontrak",
        grade: "staff",
        joinDate: "",
        status: "active",
      }}
    />
  );
}
