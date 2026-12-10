"use client";

import { useRef, useState } from "react";
import { ChevronDownIcon, FileSpreadsheetIcon, UploadIcon } from "lucide-react";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadCsv } from "@/lib/csv";
import type { Employee } from "@/features/employee/types/employee";
import type { PayrollChange, PayrollRow } from "../types/payroll";
import { parsePayrollCsv, payrollToCsv } from "../utils/payroll-csv";

type ImportOutcome = { ok: true; created: number } | { ok: false; errors: string[] };

/** Dropdown Actions di header Payroll: Import dan Export (CSV). */
export function PayrollDataActions({
  rows,
  visible,
  employees,
  ready,
  commit,
}: {
  /** Semua penggajian, untuk mendeteksi periode yang sudah ada saat import. */
  rows: readonly PayrollRow[];
  /** Baris yang sedang tampil (sudah difilter), untuk export. */
  visible: readonly PayrollRow[];
  employees: readonly Employee[];
  ready: boolean;
  commit: (change: PayrollChange) => boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [outcome, setOutcome] = useState<ImportOutcome | null>(null);

  async function importFile(file: File) {
    const result = parsePayrollCsv(
      await file.text(),
      new Set(rows.map((row) => row.id)),
      employees,
      new Date().toISOString(),
    );
    if (!result.ok) {
      setOutcome(result);
      return;
    }
    // Validasi sudah lolos untuk semua baris; commit satu per satu dan berhenti bila gagal.
    let created = 0;
    for (const record of result.records) {
      if (!commit({ type: "create", record })) break;
      created++;
    }
    setOutcome(
      created === result.records.length
        ? { ok: true, created }
        : {
            ok: false,
            errors: [
              `${created} of ${result.records.length} payroll runs were saved. See the message above the list.`,
            ],
          },
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" disabled={!ready} />}>
          Actions
          <ChevronDownIcon data-icon="inline-end" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => fileInput.current?.click()}>
            <UploadIcon />
            Import
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={visible.length === 0}
            onClick={() =>
              downloadCsv(
                `payroll-${new Date().toISOString().slice(0, 10)}.csv`,
                payrollToCsv(visible),
              )
            }
          >
            <FileSpreadsheetIcon />
            Export
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        aria-hidden
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // file yang sama bisa dipilih lagi
          if (file) void importFile(file);
        }}
      />
      <Dialog open={outcome !== null} onOpenChange={(open) => !open && setOutcome(null)}>
        <DialogContent className="sm:max-w-md">
          {outcome && (
            <>
              <DialogHeader>
                <DialogTitle>{outcome.ok ? "Import complete" : "Import failed"}</DialogTitle>
                <DialogDescription>
                  {outcome.ok
                    ? `${outcome.created} payroll runs added as inactive, with payslips for all active employees.`
                    : "No payroll runs were imported. Fix these rows and try again. Export a file first to see the expected columns."}
                </DialogDescription>
              </DialogHeader>
              {!outcome.ok && (
                <ul className="max-h-64 list-disc space-y-1 overflow-y-auto ps-5 text-sm text-destructive">
                  {outcome.errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              )}
              <DialogFooter>
                <DialogClose render={<Button />}>Close</DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
