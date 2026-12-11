"use client";

import { useState } from "react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SalesInvoiceList } from "../invoice/components/sales-invoice-list";
import { SalesReturnList } from "../return/components/sales-return-list";

/**
 * Halaman Sales: tab Sales Invoice dan Sales Return. `TabsList` dirender di dalam
 * card tab aktif (di atas toolbar), jadi hanya tab aktif yang di-mount.
 */
export function SalesPage() {
  const [tab, setTab] = useState("invoice");
  const header = (
    <TabsList variant="line" aria-label="Sales documents" className="h-11">
      <TabsTrigger value="invoice" className="data-active:font-semibold">
        Sales Invoice
      </TabsTrigger>
      <TabsTrigger value="return" className="data-active:font-semibold">
        Sales Return
      </TabsTrigger>
    </TabsList>
  );
  return (
    <AppBody>
      <PageHeading title="Sales" currentPage="Sales" />
      <Tabs value={tab} onValueChange={(next) => setTab(String(next))} className="min-w-0 flex-1">
        {tab === "invoice" && <SalesInvoiceList header={header} />}
        {tab === "return" && <SalesReturnList header={header} />}
      </Tabs>
    </AppBody>
  );
}
