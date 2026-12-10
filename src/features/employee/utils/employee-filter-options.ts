import type { SelectOption } from "@/components/filter/types";
import type { BadgeTone } from "@/components/status-badge";

import type { Employee } from "../types/employee";
import {
  EMPLOYEE_BRANCHES,
  NO_BRANCH,
  branchLabels,
  departmentInfo,
  divisionLabels,
  divisionOptions,
  employmentTypeLabels,
} from "./employee-options";

/**
 * Opsi filter Employment. "Outsourcing" belum dipakai, jadi tampil tapi tidak
 * bisa dipilih (`disabled`).
 */
export const employmentTypeFilterOptions: SelectOption[] = [
  { value: "tetap", label: employmentTypeLabels.tetap },
  { value: "kontrak", label: employmentTypeLabels.kontrak },
  { value: "magang", label: employmentTypeLabels.magang },
  { value: "outsourcing", label: "Outsourcing (coming soon)", disabled: true },
];

const divisionTones: Record<string, BadgeTone> = {
  "human-capital": "violet",
  finance: "emerald",
  production: "orange",
  marketing: "rose",
  sales: "blue",
  logistic: "amber",
  technology: "slate",
};

/** Opsi Division yang tampil sebagai badge berwarna (`tone`). */
export const divisionFilterOptions: SelectOption[] = divisionOptions.map(
  (option) => ({ ...option, tone: divisionTones[option.value] }),
);

/** Opsi Branch, termasuk "No branch yet" untuk pegawai yang belum ditempatkan. */
export const branchFilterOptions: SelectOption[] = [
  ...EMPLOYEE_BRANCHES.map((value) => ({ value, label: branchLabels[value] })),
  { value: NO_BRANCH, label: "No branch yet" },
];

/** Opsi Position dari data: divisi sebagai `description`, departemen sebagai `keywords`. */
export function positionFilterOptions(rows: readonly Employee[]): SelectOption[] {
  const byPosition = new Map<string, Employee>();
  for (const row of rows) if (!byPosition.has(row.position)) byPosition.set(row.position, row);
  return [...byPosition.values()]
    .sort((a, b) => a.position.localeCompare(b.position, "en"))
    .map((row) => ({
      value: row.position,
      label: row.position,
      description: divisionLabels[row.division],
      keywords: [departmentInfo[row.department].label],
    }));
}
