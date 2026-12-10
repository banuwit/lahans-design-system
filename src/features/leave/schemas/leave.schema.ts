import { z } from "zod";

import { LEAVE_STATUSES, LEAVE_TYPES } from "../utils/leave-options";

export const leaveSchema = z
  .object({
    id: z.string().min(1),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    /** `Employee.id`, bukan nomor induk pegawai. */
    employeeId: z.string().min(1, "Select an employee."),
    type: z.enum(LEAVE_TYPES, "Select a leave type."),
    startDate: z.iso.date("Pick a start date."),
    endDate: z.iso.date("Pick an end date."),
    reason: z
      .string()
      .trim()
      .min(1, "Required.")
      .max(500, "500 characters max."),
    status: z.enum(LEAVE_STATUSES),
    /** Waktu keputusan approve/reject; kosong selama pending. */
    reviewedAt: z.iso.datetime().or(z.literal("")),
    /** Catatan reviewer; wajib saat menolak. */
    reviewNote: z.string().trim().max(500, "500 characters max."),
  })
  .refine((leave) => leave.endDate >= leave.startDate, {
    path: ["endDate"],
    message: "End date can’t be before the start date.",
  });
