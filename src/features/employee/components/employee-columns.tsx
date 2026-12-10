import { CircleCheckIcon, CircleMinusIcon, MapPinIcon } from "lucide-react";

import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import type { Employee } from "../types/employee";
import {
  formatEmployeeDateShort,
  formatTenure,
  initials,
} from "../utils/employee-format";
import {
  branchLabels,
  departmentInfo,
  divisionLabels,
  employmentTypeLabels,
  employmentTypeTones,
  gradeLabels,
  statusLabels,
  statusTones,
} from "../utils/employee-options";

export const employeeColumns: CrudColumn<Employee>[] = [
  {
    key: "name",
    label: "Employee",
    value: (row) => row.name,
    width: 230,
    render: (row) => (
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
        >
          {initials(row.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{row.name}</p>
          <p className="font-mono text-xs text-muted-foreground">ID {row.employeeId}</p>
        </div>
      </div>
    ),
  },
  {
    key: "position",
    label: "Position",
    value: (row) => row.position,
    width: 200,
    render: (row) => (
      <div className="min-w-0">
        <p className="truncate">{row.position}</p>
        <p className="truncate text-xs text-muted-foreground">
          {divisionLabels[row.division]} - {gradeLabels[row.grade]}
        </p>
      </div>
    ),
  },
  {
    key: "placement",
    label: "Placement",
    value: (row) => (row.branch ? branchLabels[row.branch] : ""),
    width: 240,
    render: (row) => (
      <div className="min-w-0">
        {row.branch ? (
          <p className="flex items-center gap-1">
            <MapPinIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{branchLabels[row.branch]}</span>
          </p>
        ) : (
          <p className="flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
            <MapPinIcon aria-hidden className="size-3.5 shrink-0" />
            No branch yet
          </p>
        )}
        <p className="truncate text-xs text-muted-foreground">
          {departmentInfo[row.department].label}
        </p>
      </div>
    ),
  },
  {
    key: "employmentType",
    label: "Employment",
    value: (row) => employmentTypeLabels[row.employmentType],
    width: 120,
    render: (row) => (
      <StatusBadge tone={employmentTypeTones[row.employmentType]}>
        {employmentTypeLabels[row.employmentType]}
      </StatusBadge>
    ),
  },
  {
    key: "status",
    label: "Status",
    value: (row) => statusLabels[row.status],
    width: 130,
    render: (row) => (
      <StatusBadge tone={statusTones[row.status]}>
        {row.status === "active" ? (
          <CircleCheckIcon data-icon="inline-start" />
        ) : (
          <CircleMinusIcon data-icon="inline-start" />
        )}
        {statusLabels[row.status]}
      </StatusBadge>
    ),
  },
  {
    key: "joinDate",
    label: "Join date (tenure)",
    value: (row) => row.joinDate,
    width: 170,
    render: (row) => (
      <div>
        <p className="font-semibold">{formatEmployeeDateShort(row.joinDate)}</p>
        <p className="text-xs text-muted-foreground">
          {formatTenure(row.joinDate, new Date())}
        </p>
      </div>
    ),
  },
];
