import { z } from "zod";

import {
  EMPLOYEE_BRANCHES,
  EMPLOYEE_GRADES,
} from "@/features/employee/utils/employee-options";
import { PAYROLL_AUTO_PROCESSES, PAYROLL_SCOPES } from "../utils/payroll-options";

const amount = z.number().int().min(0, "Amount can't be negative.");

const lineSchema = z.object({
  label: z.string().trim().min(1, "Enter a component name.").max(100),
  amount,
});

const bpjsSchema = z.object({ amount, manual: z.boolean() });

export const payrollSlipSchema = z.object({
  /** `Employee.id`. */
  employeeId: z.string().min(1),
  /** Data pegawai saat diproses, agar slip lama tidak berubah bila data pegawai diubah. */
  employee: z.object({
    code: z.string(),
    name: z.string(),
    position: z.string(),
    grade: z.enum(EMPLOYEE_GRADES),
    branch: z.enum(EMPLOYEE_BRANCHES).or(z.literal("")),
  }),
  absentDays: z.number().int().min(0, "Can't be negative."),
  note: z.string().max(500),
  /** Baris pertama selalu Gaji Pokok (dasar potongan absen dan BPJS). */
  wages: z.array(lineSchema).min(1),
  allowances: z.array(lineSchema),
  bpjsHealth: bpjsSchema,
  bpjsEmployment: bpjsSchema,
  incomeTax: amount,
  deductions: z.array(lineSchema),
  /** Pernah disesuaikan manual lewat editor slip. */
  adjusted: z.boolean(),
});

export const payrollBatchSchema = z
  .object({
    /** Periode `yyyyMM`; satu penggajian per bulan. */
    id: z.string().regex(/^\d{6}$/),
    title: z.string().trim().min(1, "Enter a title.").max(150, "Use 150 characters or fewer."),
    processDate: z.iso.date("Enter a valid date."),
    periodStart: z.iso.date("Enter a valid date."),
    periodEnd: z.iso.date("Enter a valid date."),
    workDays: z.number().int().min(1, "Enter at least 1 day.").max(31, "Enter 31 days or fewer."),
    scope: z.enum(PAYROLL_SCOPES),
    /** Kosong = semua golongan. */
    grades: z.array(z.enum(EMPLOYEE_GRADES)),
    branch: z.enum(EMPLOYEE_BRANCHES).or(z.literal("")),
    autoProcess: z.array(z.enum(PAYROLL_AUTO_PROCESSES)),
    active: z.boolean(),
    slips: z.array(payrollSlipSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .refine((batch) => batch.periodStart <= batch.periodEnd, {
    path: ["periodEnd"],
    message: "End date must be on or after the start date.",
  });
