import type { ReactNode } from "react";
import Link from "next/link";
import {
  BriefcaseBusinessIcon,
  CircleCheckIcon,
  CircleMinusIcon,
  MapPinIcon,
} from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { Card } from "@/components/ui/card";
import type { Employee } from "../types/employee";
import { initials } from "../utils/employee-format";
import {
  EMPLOYEE_BASE_PATH,
  branchLabels,
  divisionLabels,
  employmentTypeLabels,
  employmentTypeTones,
  gradeLabels,
  statusLabels,
  statusTones,
} from "../utils/employee-options";

function Detail({ icon: Icon, children }: { icon: typeof MapPinIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 truncate">{children}</span>
    </p>
  );
}

/** Card satu pegawai untuk tab Gallery; `actions` adalah menu aksi baris. */
export function EmployeeCard({
  employee,
  actions,
}: {
  employee: Employee;
  actions: ReactNode;
}) {
  return (
    <Card className="relative h-full gap-4 p-4 transition-shadow hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
        >
          {initials(employee.name)}
        </span>
        <div className="min-w-0 flex-1">
          <Link
            href={`${EMPLOYEE_BASE_PATH}/${employee.id}`}
            className="block truncate font-semibold outline-none after:absolute after:inset-0"
          >
            {employee.name}
          </Link>
          <p className="font-mono text-xs text-muted-foreground">ID {employee.employeeId}</p>
        </div>
        <div className="relative z-10 -me-2 -mt-1 shrink-0">{actions}</div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <StatusBadge tone={statusTones[employee.status]}>
          {employee.status === "active" ? (
            <CircleCheckIcon data-icon="inline-start" />
          ) : (
            <CircleMinusIcon data-icon="inline-start" />
          )}
          {statusLabels[employee.status]}
        </StatusBadge>
        <StatusBadge tone={employmentTypeTones[employee.employmentType]}>
          {employmentTypeLabels[employee.employmentType]}
        </StatusBadge>
      </div>

      <div className="flex flex-col gap-1.5">
        <Detail icon={BriefcaseBusinessIcon}>
          {employee.position} · {divisionLabels[employee.division]} - {gradeLabels[employee.grade]}
        </Detail>
        <Detail icon={MapPinIcon}>
          {employee.branch ? branchLabels[employee.branch] : "No branch yet"}
        </Detail>
      </div>
    </Card>
  );
}
