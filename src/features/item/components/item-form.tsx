"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { itemSchema } from "../schemas/item.schema";
import type { Item } from "../types/item";
import type { ItemRefs } from "../hooks/use-item-refs";
import { statusOptions, unitOptions } from "../utils/item-options";

const createFields = (
  categoryOptions: ItemRefs["categoryOptions"],
  brandOptions: ItemRefs["brandOptions"],
): CrudField<Item>[] => [
  { name: "code", label: "Item code", required: true, placeholder: "BRG.01.0001" },
  { name: "name", label: "Item name", required: true, placeholder: "Kopi Bubuk Robusta 250 g" },
  { name: "category", label: "Category", type: "select", required: true, options: categoryOptions },
  { name: "brand", label: "Brand", type: "select", required: true, options: brandOptions },
  { name: "unit", label: "Unit", type: "select", required: true, options: unitOptions },
  { name: "price", label: "Price (IDR)", type: "number", required: true },
  { name: "stock", label: "Stock", type: "number", required: true },
  {
    name: "minStock",
    label: "Minimum stock",
    type: "number",
    required: true,
    description: "Stock at or below this is marked low.",
  },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function ItemForm({
  categoryOptions,
  brandOptions,
  ...props
}: CrudFormProps<Item> & Pick<ItemRefs, "categoryOptions" | "brandOptions">) {
  return (
    <CrudForm
      {...props}
      schema={itemSchema}
      fields={createFields(categoryOptions, brandOptions)}
      submitLabel="Save item"
      fieldsClassName="grid gap-4 sm:grid-cols-2"
      defaults={{
        code: "",
        name: "",
        category: "",
        brand: "",
        unit: "PCS",
        price: 0,
        stock: 0,
        minStock: 0,
        status: "active",
      }}
    />
  );
}
