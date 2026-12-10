"use client";

import { useEffect } from "react";
import { PrinterIcon } from "lucide-react";

import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import type { SalesInvoice } from "../types/sales-invoice";
import { SalesInvoiceDetail } from "./sales-invoice-detail";

/** Lembar cetak sales invoice; dialog print browser langsung terbuka. */
export function SalesInvoicePrintPage({
  salesInvoice,
}: {
  salesInvoice: SalesInvoice;
}) {
  useEffect(() => {
    window.print();
  }, []);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8 print:max-w-none print:p-0">
      <div className="flex justify-end gap-2 print:hidden">
        <Button variant="outline" onClick={() => window.close()}>
          Close
        </Button>
        <Button onClick={() => window.print()}>
          <PrinterIcon />
          Print
        </Button>
      </div>
      <header className="flex items-start justify-between gap-4 border-b pb-4">
        <AppLogo className="w-32" preload />
        <div className="text-right">
          <h1 className="text-xl font-semibold">Sales Invoice</h1>
          <p className="text-sm text-muted-foreground tabular-nums">
            {salesInvoice.number}
          </p>
        </div>
      </header>
      <SalesInvoiceDetail salesInvoice={salesInvoice} />
    </main>
  );
}
