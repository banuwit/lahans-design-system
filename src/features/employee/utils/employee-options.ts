import type { BadgeTone } from "@/components/status-badge";

export const EMPLOYEE_DEPARTMENTS = [
  "engineering",
  "design",
  "finance",
  "human-resource",
  "marketing",
  "operations",
] as const;

export const EMPLOYEE_STATUSES = ["active", "on-leave", "inactive"] as const;

export const departmentLabels: Record<(typeof EMPLOYEE_DEPARTMENTS)[number], string> = {
  engineering: "Engineering",
  design: "Design",
  finance: "Finance",
  "human-resource": "Human Resource",
  marketing: "Marketing",
  operations: "Operations",
};

export const statusLabels: Record<(typeof EMPLOYEE_STATUSES)[number], string> = {
  active: "Aktif",
  "on-leave": "Cuti",
  inactive: "Nonaktif",
};

export const statusTones: Record<(typeof EMPLOYEE_STATUSES)[number], BadgeTone> = {
  active: "emerald",
  "on-leave": "amber",
  inactive: "slate",
};

export const departmentOptions = EMPLOYEE_DEPARTMENTS.map((value) => ({
  value,
  label: departmentLabels[value],
}));

export const statusOptions = EMPLOYEE_STATUSES.map((value) => ({
  value,
  label: statusLabels[value],
}));

export const EMPLOYEE_BASE_PATH = "/employee";
