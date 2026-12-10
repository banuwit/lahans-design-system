"use client";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SalesInvoiceList } from "../invoice/components/sales-invoice-list";
import { SalesReturnList } from "../return/components/sales-return-list";

/** Halaman Sales: tab Sales Invoice dan Sales Return. */
export function SalesPage() {
  return (
    <AppBody>
      <PageHeading title="Sales" currentPage="Sales" />
      <Tabs defaultValue="invoice" className="min-w-0 gap-4">
        <TabsList variant="line" aria-label="Sales documents">
          <TabsTrigger value="invoice" className="flex-none px-3">
            Sales Invoice
          </TabsTrigger>
          <TabsTrigger value="return" className="flex-none px-3">
            Sales Return
          </TabsTrigger>
        </TabsList>
        <TabsContent value="invoice" className="min-w-0">
          <SalesInvoiceList />
        </TabsContent>
        <TabsContent value="return" className="min-w-0">
          <SalesReturnList />
        </TabsContent>
      </Tabs>
    </AppBody>
  );
}
