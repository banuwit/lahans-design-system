import { z } from "zod";

import { EMPLOYEE_DEPARTMENTS, EMPLOYEE_STATUSES } from "../utils/employee-options";

const text = z
  .string()
  .trim()
  .min(1, "Wajib diisi.")
  .max(255, "Maksimal 255 karakter.");

export const employeeSchema = z.object({
  id: text,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  employeeId: text
    .toUpperCase()
    .regex(/^EMP-\d{4}$/, "Gunakan format EMP-0000."),
  name: text,
  email: z.email("Email tidak valid.").trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|0)8\d{7,11}$/, "Gunakan nomor ponsel Indonesia, mis. 081234567890.")
    .or(z.literal("")),
  department: z.enum(EMPLOYEE_DEPARTMENTS, "Pilih departemen."),
  position: text,
  joinDate: z.iso.date("Tanggal tidak valid."),
  status: z.enum(EMPLOYEE_STATUSES, "Pilih status."),
});
