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
import type { ItemRefs } from "../hooks/use-item-refs";
import type { Item, ItemChange } from "../types/item";
import {
  itemsToCsv,
  itemTemplateCsv,
  parseItemCsv,
} from "../utils/item-csv";

type ImportOutcome =
  | { ok: true; created: number; updated: number }
  | { ok: false; errors: string[] };

/** Dropdown Actions di header Item: Template, Import, Export (CSV). */
export function ItemDataActions({
  data,
  rows,
  ready,
  commit,
  refs,
}: {
  /** Semua data, untuk mencocokkan kode saat import. */
  data: readonly Item[];
  /** Baris yang sedang tampil (sudah difilter), untuk export. */
  rows: readonly Item[];
  ready: boolean;
  commit: (change: ItemChange) => boolean;
  /** Brand/category untuk menerjemahkan id ↔ kode di CSV. */
  refs: Pick<ItemRefs, "brands" | "categories">;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [outcome, setOutcome] = useState<ImportOutcome | null>(null);

  async function importFile(file: File) {
    const result = parseItemCsv(await file.text(), data, new Date().toISOString(), refs);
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
            onClick={() => downloadCsv("item-template.csv", itemTemplateCsv())}
          >
            <FileDownIcon />
            Template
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
                `items-${new Date().toISOString().slice(0, 10)}.csv`,
                itemsToCsv(rows, refs),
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
                    ? `${outcome.created} items added, ${outcome.updated} updated.`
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
