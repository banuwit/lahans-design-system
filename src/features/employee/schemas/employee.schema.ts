import { z } from "zod";

import {
  EMPLOYEE_BRANCHES,
  EMPLOYEE_DEPARTMENTS,
  EMPLOYEE_DIVISIONS,
  EMPLOYEE_GRADES,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  departmentInfo,
} from "../utils/employee-options";

const text = z
  .string()
  .trim()
  .min(1, "Required.")
  .max(255, "255 characters max.");

export const employeeSchema = z
  .object({
    id: text,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    employeeId: text
      .toUpperCase()
      .regex(/^LMN-\d{4}$/, "Use the format LMN-0000."),
    name: text,
    email: z.email("Invalid email.").trim().toLowerCase(),
    phone: z
      .string()
      .trim()
      .regex(/^(\+62|0)8\d{7,11}$/, "Use an Indonesian mobile number, e.g. 081234567890.")
      .or(z.literal("")),
    division: z.enum(EMPLOYEE_DIVISIONS, "Select a division."),
    department: z.enum(EMPLOYEE_DEPARTMENTS, "Select a department."),
    position: text,
    /** Kosong = belum ditempatkan di cabang mana pun. */
    branch: z.enum(EMPLOYEE_BRANCHES, "Select a branch.").or(z.literal("")),
    employmentType: z.enum(EMPLOYMENT_TYPES, "Select an employment type."),
    grade: z.enum(EMPLOYEE_GRADES, "Select a grade."),
    joinDate: z.iso.date("Invalid date."),
    status: z.enum(EMPLOYEE_STATUSES, "Select a status."),
  })
  .refine((employee) => departmentInfo[employee.department].division === employee.division, {
    path: ["department"],
    message: "This department isn’t part of the selected division.",
  });
