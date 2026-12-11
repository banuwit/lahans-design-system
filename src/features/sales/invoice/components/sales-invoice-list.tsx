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
import type { SalesInvoice } from "../types/sales-invoice";
import { salesInvoices } from "../utils/sales-invoice-data";
import { statusLabels } from "../utils/sales-invoice-format";
import { createSalesInvoiceColumns } from "./sales-invoice-columns";
import { SalesInvoiceViewDialog } from "./sales-invoice-view-dialog";

const branchOptions = [
  ...new Set(salesInvoices.map((row) => row.branch)),
]
  .sort()
  .map((branch) => ({ label: branch, value: branch }));

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  label,
  value,
}));

const NO_PINNING: ColumnPinningState = { start: [], end: [] };

/** Tabel sales invoice; dirender di tab "Sales Invoice" halaman Sales. */
export function SalesInvoiceList({ header }: { header: ReactNode }) {
  const [viewing, setViewing] = useState<SalesInvoice | null>(null);
  const columns = useMemo(
    () => createSalesInvoiceColumns({ onView: setViewing }),
    [],
  );
  // `branch` dan `status` hanya kolom bantu untuk facet; nilainya sudah tampil
  // di kolom Number dan Total Amount, jadi disembunyikan.
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({
    branch: false,
    status: false,
  });
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [dateRange, setDateRange] = useState<DateRangeValue>(null);
  const rows = dateRange
    ? salesInvoices.filter(
        (row) => row.transDate >= dateRange.from && row.transDate <= dateRange.to,
      )
    : salesInvoices;
  // Desktop: No dan Number tetap terlihat saat tabel di-scroll horizontal.
  // HP: tanpa pin, karena kolom pin memakan hampir seluruh lebar layar.
  const isMobile = useIsMobile();
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: ["no", "number"],
    end: [],
  });
  return (
    <section aria-label="Daftar sales invoice" className="flex min-w-0 flex-1 flex-col">
      {/* Bar tab di tepi atas card (garis bawah), seperti tab di halaman kursus. */}
      <Card className="flex-1 gap-0 py-0">
        <div className="overflow-x-auto px-4 pt-2 pb-px shadow-[inset_0_-1px_0_var(--color-border)]">{header}</div>
        <CardContent className="min-w-0 flex-1 py-(--card-spacing)">
          <DataGridClient
            fillHeight
            columns={columns}
            data={rows}
            getRowId={(row) => row.id}
            defaultSorting={[{ id: "totalAmount", desc: true }]}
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
                { key: "number", placeholder: "Search invoice number..." },
              ],
              facets: [
                {
                  key: "status",
                  title: "Status",
                  options: statusOptions,
                  variant: "single",
                },
                { key: "branch", title: "Branch", options: branchOptions },
              ],
            }}
            filterSlot={
              <DateRangeFilter
                value={dateRange}
                onValueChange={setDateRange}
                placeholder="Trans date"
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
            emptyTitle={dateRange ? "Sales invoice tidak ditemukan" : "Belum ada sales invoice"}
            emptyFilteredTitle="Sales invoice tidak ditemukan"
            emptyFilteredDescription="Coba nomor invoice lain atau ubah filter."
          />
        </CardContent>
      </Card>
      <SalesInvoiceViewDialog
        salesInvoice={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />
    </section>
  );
}
