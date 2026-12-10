import { z } from "zod";

const text = z.string().trim().min(1, "Required.").max(255, "255 characters max.");

export const CUSTOMER_CATEGORY_STATUSES = ["active", "inactive"] as const;

export const customerCategorySchema = z.object({
  id: text,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  code: text.toUpperCase().regex(/^[A-Z0-9-]{2,12}$/, "Use 2–12 letters, digits, or dashes."),
  name: text,
  description: z.string().trim().max(500, "500 characters max."),
  status: z.enum(CUSTOMER_CATEGORY_STATUSES, "Select a status."),
});
