"use client";

import { useState } from "react";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";

import { AppBody } from "@/components/app-body";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { initialSalesInvoices } from "@/mocks/sales-invoice.mock";
import { statusLabels } from "../utils/sales-invoice-format";
import { salesInvoiceColumns } from "./sales-invoice-columns";

const branchOptions = [...new Set(initialSalesInvoices.map((row) => row.branch))]
  .sort()
  .map((branch) => ({ label: branch, value: branch }));

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  label,
  value,
}));

export function SalesInvoicePage() {
  // `branch` dan `status` hanya kolom bantu untuk facet; nilainya sudah tampil
  // di kolom Number dan Total Amount, jadi disembunyikan.
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({
    branch: false,
    status: false,
  });
  const [order, setOrder] = useState<ColumnOrderState>([]);
  // No dan Number tetap terlihat saat tabel di-scroll horizontal.
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: ["no", "number"],
    end: [],
  });
  return (
    <AppBody>
      <PageHeading title="Sales Invoice" currentPage="Sales Invoice" />
      <section aria-label="Daftar sales invoice" className="min-w-0">
        <Card>
          <CardContent className="min-w-0">
            <DataGridClient
              columns={salesInvoiceColumns}
              data={initialSalesInvoices}
              getRowId={(row) => row.id}
              defaultSorting={[{ id: "totalAmount", desc: true }]}
              columnState={{
                visibility,
                order,
                pinning,
                onVisibilityChange: setVisibility,
                onOrderChange: setOrder,
                onPinningChange: setPinning,
              }}
              toolbar={{
                searches: [{ key: "number", placeholder: "Search invoice number..." }],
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
              showVisibilityToggle={false}
              showHeaderVisibilityToggle={false}
              emptyTitle="Belum ada sales invoice"
              emptyFilteredTitle="Sales invoice tidak ditemukan"
              emptyFilteredDescription="Coba nomor invoice lain atau ubah filter."
            />
          </CardContent>
        </Card>
      </section>
    </AppBody>
  );
}
