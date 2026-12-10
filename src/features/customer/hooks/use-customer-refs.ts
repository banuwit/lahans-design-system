"use client";

import { useMemo } from "react";

import { toRefOptions } from "@/lib/ref-options";
import { useCustomerCategories } from "../category/hooks/use-customer-categories";
import { useCustomerTypes } from "../type/hooks/use-customer-types";

type Ref = { id: string; code: string; name: string };

export type CustomerRefs = {
  types: readonly Ref[];
  categories: readonly Ref[];
  typeName: (id: string) => string;
  categoryName: (id: string) => string;
  typeOptions: ReturnType<typeof toRefOptions>;
  categoryOptions: ReturnType<typeof toRefOptions>;
};

const lookup = (rows: readonly Ref[]) => {
  const names = new Map(rows.map((row) => [row.id, row.name]));
  return (id: string) => names.get(id) ?? "—";
};

/** Type dan category yang dirujuk customer (lewat id), beserta label dan opsi select. */
export function useCustomerRefs(): CustomerRefs {
  const { data: types } = useCustomerTypes();
  const { data: categories } = useCustomerCategories();
  return useMemo(
    () => ({
      types,
      categories,
      typeName: lookup(types),
      categoryName: lookup(categories),
      typeOptions: toRefOptions(types),
      categoryOptions: toRefOptions(categories),
    }),
    [types, categories],
  );
}
