"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { categorySchema } from "../schemas/category.schema";
import type { Category } from "../types/category";
import { statusOptions } from "../utils/category-options";

const fields: CrudField<Category>[] = [
  { name: "code", label: "Category code", required: true, placeholder: "KOPI" },
  { name: "name", label: "Category name", required: true, placeholder: "Kopi" },
  { name: "description", label: "Description", type: "textarea", description: "Optional." },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function CategoryForm(props: CrudFormProps<Category>) {
  return (
    <CrudForm
      {...props}
      schema={categorySchema}
      fields={fields}
      submitLabel="Save item category"
      defaults={{ code: "", name: "", description: "", status: "active" }}
    />
  );
}
