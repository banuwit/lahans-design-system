"use client";

import {
  CrudForm,
  type CrudField,
  type CrudFormProps,
} from "@/components/crud/crud-form";
import { employeeSchema } from "../schemas/employee.schema";
import type { Employee } from "../types/employee";
import { departmentOptions, statusOptions } from "../utils/employee-options";

const fields: CrudField<Employee>[] = [
  {
    name: "employeeId",
    label: "ID Karyawan",
    required: true,
    placeholder: "EMP-0013",
  },
  { name: "name", label: "Nama lengkap", required: true, placeholder: "Nama karyawan" },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "nama@example.com",
  },
  {
    name: "phone",
    label: "No. ponsel",
    placeholder: "081234567890",
    description: "Opsional.",
  },
  {
    name: "department",
    label: "Departemen",
    type: "select",
    required: true,
    options: departmentOptions,
  },
  { name: "position", label: "Jabatan", required: true, placeholder: "Frontend Engineer" },
  { name: "joinDate", label: "Tanggal bergabung", type: "date", required: true },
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
      fieldsClassName="grid gap-6 sm:grid-cols-2"
      defaults={{
        employeeId: "",
        name: "",
        email: "",
        phone: "",
        department: "engineering",
        position: "",
        joinDate: "",
        status: "active",
      }}
    />
  );
}
