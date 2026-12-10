import type { Employee } from "@/features/employee/types/employee";
import type { AnnouncementTarget } from "../types/announcement";

function matches(employee: Employee, target: AnnouncementTarget) {
  if (target.kind === "all") return true;
  return employee[target.kind] === target.value;
}

/** `Employee.id` penerima aktif: gabungan semua target. */
export function recipientIds(
  targets: readonly AnnouncementTarget[],
  employees: readonly Employee[],
) {
  return employees
    .filter(
      (employee) =>
        employee.status === "active" &&
        targets.some((target) => matches(employee, target)),
    )
    .map((employee) => employee.id);
}
