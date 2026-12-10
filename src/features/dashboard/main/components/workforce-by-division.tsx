"use client";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import { divisionLabels } from "@/features/employee/utils/employee-options";

import { RankedBars } from "./ranked-bars";

/**
 * Active headcount per division. Reads through useEmployees so edits made on
 * the Employee page show up here too.
 */
export function WorkforceByDivision() {
  const { data } = useEmployees();
  const active = data.filter((employee) => employee.status === "active");
  const counts = new Map<string, number>();
  for (const employee of active) {
    const label = divisionLabels[employee.division];
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const items = [...counts]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  return (
    <RankedBars
      title="Workforce by division"
      description={`${active.length} active of ${data.length} employees on record`}
      items={items}
      format={(value) => `${value}`}
      link={{ href: "/dashboard/hris", label: "HRIS" }}
      emptyText="No active employees yet. Add them on the Employee page."
    />
  );
}
