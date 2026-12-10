import { z } from "zod";

import {
  CUSTOMER_BRANCHES,
  CUSTOMER_REGIONS,
  CUSTOMER_STATUSES,
  SALESMAN_CODES,
} from "../utils/customer-options";

const text = z.string().trim().min(1, "Required.").max(255, "255 characters max.");
const amount = z
  .number("Enter a number.")
  .int("Use whole numbers.")
  .min(0, "Can’t be negative.");

export const customerSchema = z.object({
  id: text,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  code: text
    .toUpperCase()
    .regex(/^C\.\d{2}\.\d{2}\.\d{3,5}$/, "Use the format C.00.00.00000."),
  name: text,
  /** Id type (lihat tab Type). */
  type: z.string().min(1, "Select a type."),
  /** Id category (lihat tab Category). */
  category: z.string().min(1, "Select a category."),
  branch: z.enum(CUSTOMER_BRANCHES, "Select a branch."),
  region: z.enum(CUSTOMER_REGIONS, "Select a region."),
  city: text,
  salesman: z.enum(SALESMAN_CODES, "Select a salesman."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9 -]{5,18}$/, "Use digits, spaces, or dashes, e.g. 0812-3456-7890.")
    .or(z.literal("")),
  /** 0 = tanpa limit kredit. */
  limitAmount: amount,
  /** Dihitung dari piutang; tidak diisi manual. */
  outstanding: amount,
  status: z.enum(CUSTOMER_STATUSES, "Select a status."),
  registeredAt: z.iso.date("Invalid date."),
});
