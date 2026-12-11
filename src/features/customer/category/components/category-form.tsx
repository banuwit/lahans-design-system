"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { customerCategorySchema } from "../schemas/category.schema";
import type { CustomerCategory } from "../types/category";
import { statusOptions } from "../utils/category-options";

const fields: CrudField<CustomerCategory>[] = [
  { name: "code", label: "Category code", required: true, placeholder: "RETAIL" },
  { name: "name", label: "Category name", required: true, placeholder: "Retail" },
  { name: "description", label: "Description", type: "textarea", description: "Optional." },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function CustomerCategoryForm(props: CrudFormProps<CustomerCategory>) {
  return (
    <CrudForm
      {...props}
      schema={customerCategorySchema}
      fields={fields}
      submitLabel="Save customer category"
      defaults={{ code: "", name: "", description: "", status: "active" }}
    />
  );
}
