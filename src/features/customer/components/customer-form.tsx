"use client";

import { CrudForm, type CrudField, type CrudFormProps } from "@/components/crud/crud-form";
import { customerSchema } from "../schemas/customer.schema";
import type { CustomerRefs } from "../hooks/use-customer-refs";
import type { Customer } from "../types/customer";
import {
  branchOptions,
  regionOptions,
  salesmanOptions,
  statusOptions,
} from "../utils/customer-options";

const createFields = (
  typeOptions: CustomerRefs["typeOptions"],
  categoryOptions: CustomerRefs["categoryOptions"],
): CrudField<Customer>[] => [
  { name: "code", label: "Customer code", required: true, placeholder: "C.26.01.00001" },
  { name: "name", label: "Customer name", required: true, placeholder: "Sinar Mulya, Toko - Garut Kota" },
  { name: "type", label: "Type", type: "select", required: true, options: typeOptions },
  { name: "category", label: "Category", type: "select", required: true, options: categoryOptions },
  { name: "salesman", label: "Salesman", type: "select", required: true, options: salesmanOptions },
  { name: "branch", label: "Branch", type: "select", required: true, options: branchOptions },
  { name: "region", label: "Region", type: "select", required: true, options: regionOptions },
  { name: "city", label: "City", required: true, placeholder: "Garut" },
  { name: "phone", label: "Phone", placeholder: "0812-3456-7890", description: "Optional." },
  {
    name: "limitAmount",
    label: "Credit limit (IDR)",
    type: "number",
    required: true,
    description: "Fill 0 for no credit limit.",
  },
  {
    name: "outstanding",
    label: "Outstanding (IDR)",
    type: "number",
    readOnly: true,
    description: "Calculated from receivables.",
  },
  { name: "registeredAt", label: "Registered date", type: "date", required: true },
  { name: "status", label: "Status", type: "select", required: true, options: statusOptions },
];

export function CustomerForm({
  typeOptions,
  categoryOptions,
  ...props
}: CrudFormProps<Customer> & Pick<CustomerRefs, "typeOptions" | "categoryOptions">) {
  return (
    <CrudForm
      {...props}
      schema={customerSchema}
      fields={createFields(typeOptions, categoryOptions)}
      submitLabel="Save customer"
      fieldsClassName="grid gap-4 sm:grid-cols-2"
      defaults={{
        code: "",
        name: "",
        type: "",
        category: "",
        branch: "Cabang Bandung",
        region: "Jawa Barat",
        city: "",
        salesman: "BDG-SLS-GT-001",
        phone: "",
        limitAmount: 0,
        outstanding: 0,
        status: "active",
        registeredAt: "",
      }}
    />
  );
}
