"use client";

import { useRef, useState } from "react";
import {
  ChevronDownIcon,
  FileDownIcon,
  FileSpreadsheetIcon,
  UploadIcon,
} from "lucide-react";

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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadCsv } from "@/lib/csv";
import type { Employee, EmployeeChange } from "../types/employee";
import {
  employeesToCsv,
  employeeTemplateCsv,
  parseEmployeeCsv,
} from "../utils/employee-csv";

type ImportOutcome =
  | { ok: true; created: number; updated: number }
  | { ok: false; errors: string[] };

/** Dropdown Actions di header Employee: Download template, Import, Export (CSV). */
export function EmployeeDataActions({
  data,
  rows,
  ready,
  commit,
}: {
  /** Semua pegawai, untuk mencocokkan Employee ID saat import. */
  data: readonly Employee[];
  /** Baris yang sedang tampil (sudah difilter), untuk export. */
  rows: readonly Employee[];
  ready: boolean;
  commit: (change: EmployeeChange) => boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [outcome, setOutcome] = useState<ImportOutcome | null>(null);

  async function importFile(file: File) {
    const result = parseEmployeeCsv(await file.text(), data, new Date().toISOString());
    if (!result.ok) {
      setOutcome(result);
      return;
    }
    setOutcome(
      commit({ type: "import", records: result.records })
        ? { ok: true, created: result.created, updated: result.updated }
        : { ok: false, errors: ["Data was not saved. See the message above the list."] },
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
          <DropdownMenuItem
            onClick={() => downloadCsv("employee-template.csv", employeeTemplateCsv())}
          >
            <FileDownIcon />
            Download template
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => fileInput.current?.click()}>
            <UploadIcon />
            Import
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={rows.length === 0}
            onClick={() =>
              downloadCsv(
                `employees-${new Date().toISOString().slice(0, 10)}.csv`,
                employeesToCsv(rows),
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
                    ? `${outcome.created} employees added, ${outcome.updated} updated.`
                    : "No data was imported. Fix these rows and try again."}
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
