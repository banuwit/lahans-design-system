export const PAYROLL_BASE_PATH = "/payroll";

export const PAYROLL_SCOPES = ["all", "selected", "branch"] as const;
export type PayrollScope = (typeof PAYROLL_SCOPES)[number];

export const scopeLabels: Record<PayrollScope, string> = {
  all: "All employees",
  selected: "Selected employees",
  branch: "By branch",
};

export const PAYROLL_AUTO_PROCESSES = [
  "attendance",
  "reimbursement",
  "loan",
  "thr",
  "overtime",
] as const;
export type PayrollAutoProcess = (typeof PAYROLL_AUTO_PROCESSES)[number];

export const autoProcessLabels: Record<PayrollAutoProcess, string> = {
  attendance: "Attendance from check-ins",
  reimbursement: "Reimbursements",
  loan: "Loan repayments",
  thr: "THR",
  overtime: "Approved overtime",
};

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const batchPath = (id: string) => `${PAYROLL_BASE_PATH}/${id}`;
export const slipPath = (id: string, code: string) =>
  `${PAYROLL_BASE_PATH}/${id}/slip/${code}`;
