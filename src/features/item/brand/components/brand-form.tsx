"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { brandSchema } from "../schemas/brand.schema";
import type { Brand } from "../types/brand";
import { statusOptions } from "../utils/brand-options";

const fields: CrudField<Brand>[] = [
  { name: "code", label: "Brand code", required: true, placeholder: "LHN" },
  { name: "name", label: "Brand name", required: true, placeholder: "Lahans" },
  { name: "description", label: "Description", type: "textarea", description: "Optional." },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function BrandForm(props: CrudFormProps<Brand>) {
  return (
    <CrudForm
      {...props}
      schema={brandSchema}
      fields={fields}
      submitLabel="Save brand"
      defaults={{ code: "", name: "", description: "", status: "active" }}
    />
  );
}
