"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { customerTypeSchema } from "../schemas/type.schema";
import type { CustomerType } from "../types/type";
import { statusOptions } from "../utils/type-options";

const fields: CrudField<CustomerType>[] = [
  { name: "code", label: "Type code", required: true, placeholder: "GT" },
  { name: "name", label: "Type name", required: true, placeholder: "General Trade" },
  { name: "description", label: "Description", type: "textarea", description: "Optional." },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function CustomerTypeForm(props: CrudFormProps<CustomerType>) {
  return (
    <CrudForm
      {...props}
      schema={customerTypeSchema}
      fields={fields}
      submitLabel="Save customer type"
      defaults={{ code: "", name: "", description: "", status: "active" }}
    />
  );
}
