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
import type { SalesReturn } from "../types/sales-return";
import { salesReturnPrintPath } from "../utils/sales-return-path";
import { SalesReturnDetail } from "./sales-return-detail";

/** Dialog View sales return, dengan tombol Print di footer. */
export function SalesReturnViewDialog({
  salesReturn,
  onOpenChange,
}: {
  salesReturn: SalesReturn | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={salesReturn !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {salesReturn && (
          <>
            <DialogHeader>
              <DialogTitle>Sales Return</DialogTitle>
              <DialogDescription>{salesReturn.number}</DialogDescription>
            </DialogHeader>
            <SalesReturnDetail salesReturn={salesReturn} />
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Close
              </DialogClose>
              <Button
                render={
                  <a
                    href={salesReturnPrintPath(salesReturn.id)}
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
