import type { BadgeTone } from "@/components/status-badge";

export const EMPLOYEE_DIVISIONS = [
  "human-capital",
  "finance",
  "production",
  "marketing",
  "sales",
  "logistic",
  "technology",
] as const;

export const EMPLOYEE_DEPARTMENTS = [
  "hcga",
  "recruitment",
  "fat",
  "production",
  "quality-control",
  "marketing-strategy",
  "sales",
  "warehouse",
  "it",
] as const;

export const EMPLOYEE_BRANCHES = [
  "kantor-pusat-bandung",
  "cirebon",
  "garut",
  "purwakarta",
  "tasikmalaya",
] as const;

export const EMPLOYMENT_TYPES = ["tetap", "kontrak", "magang"] as const;

export const EMPLOYEE_GRADES = [
  "manager",
  "supervisor",
  "staff",
  "non-staff",
  "operator",
] as const;

export const EMPLOYEE_STATUSES = ["active", "inactive"] as const;

type Division = (typeof EMPLOYEE_DIVISIONS)[number];
type Department = (typeof EMPLOYEE_DEPARTMENTS)[number];

export const divisionLabels: Record<Division, string> = {
  "human-capital": "Human Capital",
  finance: "Finance",
  production: "Production",
  marketing: "Marketing",
  sales: "Sales",
  logistic: "Logistics",
  technology: "Technology",
};

/** Departemen beserta divisi induknya. */
export const departmentInfo: Record<Department, { label: string; division: Division }> = {
  hcga: { label: "HCGA", division: "human-capital" },
  recruitment: { label: "Recruitment & Talent", division: "human-capital" },
  fat: { label: "Finance, Accounting & Tax (FAT)", division: "finance" },
  production: { label: "Production", division: "production" },
  "quality-control": { label: "Quality Control", division: "production" },
  "marketing-strategy": { label: "Marketing Strategy & Promotion", division: "marketing" },
  sales: { label: "Sales & Marketing", division: "sales" },
  warehouse: { label: "Warehouse & Logistic", division: "logistic" },
  it: { label: "IT & Digital", division: "technology" },
};

export const branchLabels: Record<(typeof EMPLOYEE_BRANCHES)[number], string> = {
  "kantor-pusat-bandung": "Bandung Head Office",
  cirebon: "Cirebon",
  garut: "Garut",
  purwakarta: "Purwakarta",
  tasikmalaya: "Tasikmalaya",
};

export const employmentTypeLabels: Record<(typeof EMPLOYMENT_TYPES)[number], string> = {
  tetap: "Permanent",
  kontrak: "Contract",
  magang: "Intern",
};

export const employmentTypeTones: Record<(typeof EMPLOYMENT_TYPES)[number], BadgeTone> = {
  tetap: "emerald",
  kontrak: "blue",
  magang: "violet",
};

export const gradeLabels: Record<(typeof EMPLOYEE_GRADES)[number], string> = {
  manager: "Manager",
  supervisor: "Supervisor",
  staff: "Staff",
  "non-staff": "Non Staff",
  operator: "Operator",
};

export const statusLabels: Record<(typeof EMPLOYEE_STATUSES)[number], string> = {
  active: "Active",
  inactive: "Inactive",
};

export const statusTones: Record<(typeof EMPLOYEE_STATUSES)[number], BadgeTone> = {
  active: "emerald",
  inactive: "slate",
};

const toOptions = <V extends string>(values: readonly V[], labels: Record<V, string>) =>
  values.map((value) => ({ value, label: labels[value] }));

export const divisionOptions = toOptions(EMPLOYEE_DIVISIONS, divisionLabels);
export const departmentOptions = EMPLOYEE_DEPARTMENTS.map((value) => ({
  value,
  label: departmentInfo[value].label,
  description: divisionLabels[departmentInfo[value].division],
  parent: departmentInfo[value].division,
}));
export const branchOptions = toOptions(EMPLOYEE_BRANCHES, branchLabels);
export const employmentTypeOptions = toOptions(EMPLOYMENT_TYPES, employmentTypeLabels);
export const gradeOptions = toOptions(EMPLOYEE_GRADES, gradeLabels);
export const statusOptions = toOptions(EMPLOYEE_STATUSES, statusLabels);

/** Nilai filter cabang untuk pegawai yang belum ditempatkan. */
export const NO_BRANCH = "none";

export const EMPLOYEE_BASE_PATH = "/employee";
