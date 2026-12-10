"use client";

import { useMemo } from "react";

import { useBrands } from "../brand/hooks/use-brands";
import { useCategories } from "../category/hooks/use-categories";
import { toRefOptions } from "@/lib/ref-options";

type Ref = { id: string; code: string; name: string };

export type ItemRefs = {
  brands: readonly Ref[];
  categories: readonly Ref[];
  brandName: (id: string) => string;
  categoryName: (id: string) => string;
  brandOptions: ReturnType<typeof toRefOptions>;
  categoryOptions: ReturnType<typeof toRefOptions>;
};

const lookup = (rows: readonly Ref[]) => {
  const names = new Map(rows.map((row) => [row.id, row.name]));
  return (id: string) => names.get(id) ?? "—";
};

/** Brand dan category yang dirujuk item (lewat id), beserta label dan opsi select. */
export function useItemRefs(): ItemRefs {
  const { data: brands } = useBrands();
  const { data: categories } = useCategories();
  return useMemo(
    () => ({
      brands,
      categories,
      brandName: lookup(brands),
      categoryName: lookup(categories),
      brandOptions: toRefOptions(brands),
      categoryOptions: toRefOptions(categories),
    }),
    [brands, categories],
  );
}
