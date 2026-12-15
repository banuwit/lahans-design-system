"use client";

import { useMemo } from "react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomerCategoryTab } from "../category/components/category-tab";
import { useCustomers } from "../hooks/use-customers";
import { CustomerTypeTab } from "../type/components/type-tab";
import { CustomerTab } from "./customer-tab";

const countBy = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return (id: string) => counts.get(id) ?? 0;
};

/** Halaman Customer: tab Customer, Type, dan Category; tiap tab punya daftar dan tombolnya sendiri. */
export function CustomerPage() {
  const { data } = useCustomers();
  // Jumlah customer per type/category: kolom "Customers" dan penjaga hapus.
  const typeCount = useMemo(() => countBy(data.map((row) => row.type)), [data]);
  const categoryCount = useMemo(() => countBy(data.map((row) => row.category)), [data]);
  return (
    <AppBody>
      <PageHeading title="Customer" currentPage="Customer" />
      <Tabs defaultValue="customer" className="min-w-0 flex-1 gap-4">
        <TabsList variant="line" aria-label="Customer master data" className="w-full justify-start shadow-[inset_0_-1px_0_var(--color-zinc-300)] dark:shadow-[inset_0_-1px_0_var(--color-border)]">
          <TabsTrigger value="customer" className="flex-none px-3">
            Customer
          </TabsTrigger>
          <TabsTrigger value="type" className="flex-none px-3">
            Type
          </TabsTrigger>
          <TabsTrigger value="category" className="flex-none px-3">
            Category
          </TabsTrigger>
        </TabsList>
        <TabsContent value="customer" className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
          <CustomerTab />
        </TabsContent>
        <TabsContent value="type" className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
          <CustomerTypeTab customerCount={typeCount} />
        </TabsContent>
        <TabsContent value="category" className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
          <CustomerCategoryTab customerCount={categoryCount} />
        </TabsContent>
      </Tabs>
    </AppBody>
  );
}
