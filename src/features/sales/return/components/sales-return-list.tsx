"use client";

import { useMemo, useState, type ReactNode } from "react";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import {
  DateRangeFilter,
  type DateRangeValue,
} from "@/components/filter/date-range-filter";
import { dateRangePresets } from "@/components/filter/date-range-presets";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import type { SalesReturn } from "../types/sales-return";
import { salesReturns } from "../utils/sales-return-data";
import { createSalesReturnColumns } from "./sales-return-columns";
import { SalesReturnViewDialog } from "./sales-return-view-dialog";

const NO_PINNING: ColumnPinningState = { start: [], end: [] };

/** Tabel sales return; dirender di tab "Sales Return" halaman Sales. */
export function SalesReturnList({ header }: { header: ReactNode }) {
  const [viewing, setViewing] = useState<SalesReturn | null>(null);
  const columns = useMemo(
    () => createSalesReturnColumns({ onView: setViewing }),
    [],
  );
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [dateRange, setDateRange] = useState<DateRangeValue>(null);
  const rows = dateRange
    ? salesReturns.filter(
        (row) => row.returnDate >= dateRange.from && row.returnDate <= dateRange.to,
      )
    : salesReturns;
  // Desktop: No dan Number tetap terlihat saat tabel di-scroll horizontal.
  // HP: tanpa pin, karena kolom pin memakan hampir seluruh lebar layar.
  const isMobile = useIsMobile();
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: ["no", "number"],
    end: [],
  });
  return (
    <section aria-label="Daftar sales return" className="flex min-w-0 flex-1 flex-col">
      {/* Bar tab di tepi atas card (garis bawah), seperti tab di halaman kursus. */}
      <Card className="flex-1 gap-0 py-0">
        <div className="overflow-x-auto px-4 pt-2 pb-px shadow-[inset_0_-1px_0_var(--color-border)]">{header}</div>
        <CardContent className="min-w-0 flex-1 py-(--card-spacing)">
          <DataGridClient
            fillHeight
            columns={columns}
            data={rows}
            getRowId={(row) => row.id}
            columnState={{
              visibility,
              order,
              pinning: isMobile ? NO_PINNING : pinning,
              onVisibilityChange: setVisibility,
              onOrderChange: setOrder,
              onPinningChange: setPinning,
            }}
            toolbar={{
              searches: [
                { key: "number", placeholder: "Search return number…" },
              ],
            }}
            filterSlot={
              <DateRangeFilter
                value={dateRange}
                onValueChange={setDateRange}
                placeholder="Return date"
                presets={dateRangePresets(new Date())}
              />
            }
            pagination="advance"
            defaultPageSize={10}
            pageSizeOptions={[10, 25, 50, 100]}
            showVisibilityToggle={false}
            enableColumnOrdering
            enableColumnPinning
            showHeaderVisibilityToggle={false}
            emptyTitle={dateRange ? "No sales return found" : "No sales return yet"}
            emptyFilteredTitle="No sales return found"
            emptyFilteredDescription="Try another keyword or change the filters."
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
