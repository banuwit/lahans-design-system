"use client";

import { PrinterIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SalesInvoice } from "../types/sales-invoice";
import { salesInvoicePrintPath } from "../utils/sales-invoice-path";
import { SalesInvoiceDetail } from "./sales-invoice-detail";

/** Dialog View sales invoice, dengan tombol Print di footer. */
export function SalesInvoiceViewDialog({
  salesInvoice,
  onOpenChange,
}: {
  salesInvoice: SalesInvoice | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={salesInvoice !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {salesInvoice && (
          <>
            <DialogHeader>
              <DialogTitle>Sales Invoice</DialogTitle>
              <DialogDescription>{salesInvoice.number}</DialogDescription>
            </DialogHeader>
            <SalesInvoiceDetail salesInvoice={salesInvoice} />
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Close
              </DialogClose>
              <Button
                render={
                  <a
                    href={salesInvoicePrintPath(salesInvoice.id)}
                    target="_blank"
                    rel="noopener"
                  />
                }
                nativeButton={false}
              >
                <PrinterIcon />
                Print
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
