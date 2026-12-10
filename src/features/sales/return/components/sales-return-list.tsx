"use client";

import { useMemo, useState } from "react";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { Card, CardContent } from "@/components/ui/card";
import type { SalesReturn } from "../types/sales-return";
import { salesReturns } from "../utils/sales-return-data";
import { createSalesReturnColumns } from "./sales-return-columns";
import { SalesReturnViewDialog } from "./sales-return-view-dialog";

/** Tabel sales return; dirender di tab "Sales Return" halaman Sales. */
export function SalesReturnList() {
  const [viewing, setViewing] = useState<SalesReturn | null>(null);
  const columns = useMemo(
    () => createSalesReturnColumns({ onView: setViewing }),
    [],
  );
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  // No dan Number tetap terlihat saat tabel di-scroll horizontal.
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: ["no", "number"],
    end: [],
  });
  return (
    <section aria-label="Daftar sales return" className="min-w-0">
      <Card>
        <CardContent className="min-w-0">
          <DataGridClient
            columns={columns}
            data={salesReturns}
            getRowId={(row) => row.id}
            columnState={{
              visibility,
              order,
              pinning,
              onVisibilityChange: setVisibility,
              onOrderChange: setOrder,
              onPinningChange: setPinning,
            }}
            toolbar={{
              searches: [
                { key: "number", placeholder: "Search return number..." },
              ],
            }}
            pagination="advance"
            defaultPageSize={10}
            pageSizeOptions={[10, 25, 50, 100]}
            showVisibilityToggle={false}
            showHeaderVisibilityToggle={false}
            emptyTitle="Belum ada sales return"
            emptyFilteredTitle="Sales return tidak ditemukan"
            emptyFilteredDescription="Coba nomor retur lain."
          />
        </CardContent>
      </Card>
      <SalesReturnViewDialog
        salesReturn={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />
    </section>
  );
}
