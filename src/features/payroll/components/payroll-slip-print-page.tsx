"use client";

import { useEffect } from "react";
import { PrinterIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePayroll } from "../hooks/use-payroll";
import { PayrollSlipSheet } from "./payroll-slip-sheet";

/** Lembar cetak slip gaji; dialog print browser terbuka setelah data siap. */
export function PayrollSlipPrintPage({ id, code }: { id: string; code: string }) {
  const { rows, ready } = usePayroll();
  const batch = rows.find((row) => row.id === id);
  const slip = batch?.slips.find((item) => item.employee.code === code);
  const found = ready && !!slip;

  useEffect(() => {
    if (found) window.print();
  }, [found]);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8 print:max-w-none print:p-0">
      <div className="flex justify-end gap-2 print:hidden">
        <Button variant="outline" onClick={() => window.close()}>
          Close
        </Button>
        <Button disabled={!found} onClick={() => window.print()}>
          <PrinterIcon />
          Print
        </Button>
      </div>
      {!ready ? (
        <Skeleton className="h-96" />
      ) : batch && slip ? (
        <PayrollSlipSheet batch={batch} slip={slip} />
      ) : (
        <p className="text-center text-muted-foreground">Payslip not found in this browser.</p>
      )}
    </main>
  );
}
