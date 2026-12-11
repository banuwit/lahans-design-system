import type { ColumnDef } from "@tanstack/react-table";
import { EllipsisVerticalIcon, EyeIcon, PrinterIcon } from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderDropdown } from "@/components/data-grid/data-grid-header-dropdown";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { SalesInvoice } from "../types/sales-invoice";
import {
  formatAmount,
  formatInvoiceDate,
  outstandingOf,
  statusLabels,
  statusOf,
  statusTextClasses,
} from "../utils/sales-invoice-format";
import { salesInvoicePrintPath } from "../utils/sales-invoice-path";

const amountCell = (value: number) => (
  <span className="block text-right tabular-nums">{formatAmount(value)}</span>
);


/** Menu aksi baris (View, Print); tampil di kanan kolom Number. */
function RowActions({
  row,
  onView,
}: {
  row: SalesInvoice;
  onView: (row: SalesInvoice) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions for ${row.number}`}
          />
        }
      >
        <EllipsisVerticalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onView(row)}>
          <EyeIcon />
          View
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a href={salesInvoicePrintPath(row.id)} target="_blank" rel="noopener" />
          }
        >
          <PrinterIcon />
          Print
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function createSalesInvoiceColumns({
  onView,
}: {
  onView: (row: SalesInvoice) => void;
}): ColumnDef<DataGridFeatures, SalesInvoice>[] {
  return [
    {
      id: "no",
      header: () => <DataGridHeader title="No" />,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.store.state.pagination;
        const position = table
          .getRowModel()
          .rows.findIndex((item) => item.id === row.id);
        return (
          <span className="text-muted-foreground tabular-nums">
            {pageIndex * pageSize + position + 1}
          </span>
        );
      },
    },
    {
      accessorKey: "number",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Number" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-40">
            <p className="font-semibold tabular-nums">{row.original.number}</p>
            <p className="text-xs text-muted-foreground">{row.original.branch}</p>
          </div>
          {/* -me-2 membatalkan padding sel agar tombol menempel ke border kanan. */}
          <div className="-me-2 shrink-0">
            <RowActions row={row.original} onView={onView} />
          </div>
        </div>
      ),
    },
    {
      accessorKey: "branch",
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Branch" />,
      enableHiding: false,
    },
    {
      id: "employee",
      accessorFn: (row) => row.employee.name,
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Employee" />
      ),
      cell: ({ row }) => (
        <div className="min-w-36">
          <p className="truncate">{row.original.employee.name}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {row.original.employee.code}
          </p>
        </div>
      ),
    },
    {
      id: "customer",
      accessorFn: (row) => row.customer.name,
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Customer" />
      ),
      cell: ({ row }) => (
        <div className="min-w-56">
          <p className="truncate">{row.original.customer.name}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.customer.code} - {row.original.customer.segment}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "transDate",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Date" />
      ),
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm">
          <span className="text-muted-foreground">Trans Date - </span>
          <span className="font-semibold">
            {formatInvoiceDate(row.original.transDate)}
          </span>
        </span>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Total Amount" />
      ),
      cell: ({ row }) => {
        const status = statusOf(row.original);
        return (
          <div className="text-right">
            <p className="tabular-nums">
              {formatAmount(row.original.totalAmount)}
            </p>
            <p className={cn("text-xs font-medium", statusTextClasses[status])}>
              {statusLabels[status]}
            </p>
          </div>
        );
      },
    },
    {
      id: "status",
      accessorFn: (row) => statusOf(row),
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Status" />,
      enableHiding: false,
    },
    {
      accessorKey: "totalReceipt",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Total Receipt" />
      ),
      cell: ({ row }) =>
        row.original.totalReceipt > 0 ? (
          amountCell(row.original.totalReceipt)
        ) : (
          <span className="text-sm text-muted-foreground">No receipts</span>
        ),
    },
    {
      accessorKey: "aging",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Aging" />
      ),
      cell: ({ row }) => (
        <span className="block text-center tabular-nums">
          {row.original.aging}
        </span>
      ),
    },
    {
      id: "outstanding",
      accessorFn: (row) => outstandingOf(row),
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Outstanding" />
      ),
      cell: ({ row }) => amountCell(outstandingOf(row.original)),
    },
    {
      accessorKey: "limitAmount",
      header: ({ column }) => (
        <DataGridHeaderDropdown column={column} title="Limit Amount" />
      ),
      cell: ({ row }) => {
        const { limitAmount } = row.original;
        // Outstanding melewati limit kredit customer: tandai agar mudah dilihat.
        const overLimit =
          limitAmount > 0 && outstandingOf(row.original) > limitAmount;
        return (
          <span
            className={cn(
              "block text-right tabular-nums",
              overLimit && "font-semibold text-destructive",
            )}
            title={overLimit ? "Outstanding melebihi limit" : undefined}
          >
            {formatAmount(limitAmount)}
          </span>
        );
      },
    },
  ];
}
