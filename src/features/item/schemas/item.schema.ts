import { z } from "zod";

import { ITEM_STATUSES, ITEM_UNITS } from "../utils/item-options";

const text = z.string().trim().min(1, "Required.").max(255, "255 characters max.");
const quantity = z.number("Enter a number.").int("Use whole numbers.").min(0, "Can’t be negative.");

export const itemSchema = z.object({
  id: text,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  code: text.toUpperCase().regex(/^BRG\.\d{2}\.\d{4}$/, "Use the format BRG.00.0000."),
  name: text,
  /** Id category (lihat tab Category). */
  category: z.string().min(1, "Select a category."),
  /** Id brand (lihat tab Brand). */
  brand: z.string().min(1, "Select a brand."),
  /** Satuan jual terkecil. */
  unit: z.enum(ITEM_UNITS, "Select a unit."),
  price: quantity.positive("Must be more than 0."),
  stock: quantity,
  /** Batas stok minimum sebelum dianggap menipis. */
  minStock: quantity,
  status: z.enum(ITEM_STATUSES, "Select a status."),
});
