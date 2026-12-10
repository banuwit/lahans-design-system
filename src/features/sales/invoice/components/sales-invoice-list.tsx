"use client";

import { useMemo, useState } from "react";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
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
export function SalesInvoiceList() {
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
  // Desktop: No dan Number tetap terlihat saat tabel di-scroll horizontal.
  // HP: tanpa pin, karena kolom pin memakan hampir seluruh lebar layar.
  const isMobile = useIsMobile();
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: ["no", "number"],
    end: [],
  });
  return (
    <section aria-label="Daftar sales invoice" className="min-w-0">
      <Card>
        <CardContent className="min-w-0">
          <DataGridClient
            columns={columns}
            data={salesInvoices}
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
            pagination="advance"
            defaultPageSize={10}
            pageSizeOptions={[10, 25, 50, 100]}
            showVisibilityToggle={false}
            showHeaderVisibilityToggle={false}
            emptyTitle="Belum ada sales invoice"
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
