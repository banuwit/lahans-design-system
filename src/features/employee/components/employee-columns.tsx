import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import type { Employee } from "../types/employee";
import { departmentLabels, statusLabels, statusTones } from "../utils/employee-options";

export const employeeColumns: CrudColumn<Employee>[] = [
  { key: "name", label: "Nama", value: (row) => row.name, width: 200 },
  { key: "employeeId", label: "ID Karyawan", value: (row) => row.employeeId, width: 130 },
  { key: "email", label: "Email", value: (row) => row.email, width: 240 },
  {
    key: "department",
    label: "Departemen",
    value: (row) => departmentLabels[row.department],
    width: 160,
  },
  { key: "position", label: "Jabatan", value: (row) => row.position, width: 220 },
  {
    key: "status",
    label: "Status",
    value: (row) => statusLabels[row.status],
    render: (row) => (
      <StatusBadge tone={statusTones[row.status]}>{statusLabels[row.status]}</StatusBadge>
    ),
    width: 110,
  },
];
