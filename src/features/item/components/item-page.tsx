"use client";

import { useMemo, useState } from "react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrandTab } from "../brand/components/brand-tab";
import { CategoryTab } from "../category/components/category-tab";
import { useItems } from "../hooks/use-items";
import { ItemTab } from "./item-tab";

const countBy = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return (id: string) => counts.get(id) ?? 0;
};

/**
 * Halaman Item: tab Item, Brand, dan Category. `TabsList` dirender di dalam card
 * tab aktif (di atas toolbar), jadi hanya tab aktif yang di-mount.
 */
export function ItemPage() {
  const { data } = useItems();
  const [tab, setTab] = useState("item");
  // Jumlah item per brand/category: kolom "Items" dan penjaga hapus.
  const brandCount = useMemo(() => countBy(data.map((row) => row.brand)), [data]);
  const categoryCount = useMemo(() => countBy(data.map((row) => row.category)), [data]);
  const header = (
    <TabsList variant="line" aria-label="Item master data" className="h-11">
      <TabsTrigger value="item" className="data-active:font-semibold">
        Item
      </TabsTrigger>
      <TabsTrigger value="brand" className="data-active:font-semibold">
        Brand
      </TabsTrigger>
      <TabsTrigger value="category" className="data-active:font-semibold">
        Category
      </TabsTrigger>
    </TabsList>
  );
  return (
    <AppBody>
      <PageHeading title="Item" currentPage="Item" />
      <Tabs value={tab} onValueChange={(next) => setTab(String(next))} className="min-w-0 flex-1">
        {tab === "item" && <ItemTab header={header} />}
        {tab === "brand" && <BrandTab itemCount={brandCount} header={header} />}
        {tab === "category" && <CategoryTab itemCount={categoryCount} header={header} />}
      </Tabs>
    </AppBody>
  );
}
