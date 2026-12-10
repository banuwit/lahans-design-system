import type { z } from "zod";

import type {
  payrollBatchSchema,
  payrollSlipSchema,
} from "../schemas/payroll.schema";

export type PayrollBatch = z.infer<typeof payrollBatchSchema>;
export type PayrollSlip = z.infer<typeof payrollSlipSchema>;
export type PayrollLine = PayrollSlip["wages"][number];

export type PayrollSlipTotals = {
  earnings: number;
  absenceDeduction: number;
  bpjsHealth: number;
  bpjsEmployment: number;
  deductions: number;
  net: number;
};

/** Penggajian + angka ringkas untuk tampilan. */
export type PayrollRow = PayrollBatch & {
  employees: number;
  totalNet: number;
  adjustedSlips: number;
};

export type PayrollChange =
  | { type: "create"; record: PayrollBatch }
  | { type: "activate"; id: string; active: boolean }
  | { type: "delete"; id: string }
  | { type: "add-slips"; id: string; slips: PayrollSlip[] }
  | { type: "save-slip"; id: string; slip: PayrollSlip }
  | { type: "remove-slip"; id: string; employeeId: string };
