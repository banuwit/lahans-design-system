import type { ColumnDef } from "@tanstack/react-table";
import { EllipsisIcon, EyeIcon, PrinterIcon } from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SalesReturn } from "../types/sales-return";
import {
  approvalLabels,
  approvalTones,
  formatReturnAmount,
  formatReturnDate,
  statusLabels,
  statusTones,
} from "../utils/sales-return-format";
import { salesReturnPrintPath } from "../utils/sales-return-path";

export function createSalesReturnColumns({
  onView,
}: {
  onView: (row: SalesReturn) => void;
}): ColumnDef<DataGridFeatures, SalesReturn>[] {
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
      header: () => <DataGridHeader title="Number" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-44">
          <p className="font-semibold tabular-nums">{row.original.number}</p>
          <p className="text-xs text-muted-foreground">
            {formatReturnDate(row.original.returnDate)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "branch",
      header: () => <DataGridHeader title="Branch" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-36">
          <p>{row.original.branch}</p>
          <p className="text-xs text-muted-foreground">{row.original.region}</p>
        </div>
      ),
    },
    {
      id: "customer",
      accessorFn: (row) => row.customer.name,
      header: () => <DataGridHeader title="Customer" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-56">
          <p className="truncate">{row.original.customer.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {row.original.customer.code}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <DataGridHeader title="Status" />,
      enableSorting: false,
      cell: ({ row }) => (
        <StatusBadge tone={statusTones[row.original.status]}>
          {statusLabels[row.original.status]}
        </StatusBadge>
      ),
    },
    {
      accessorKey: "approval",
      header: () => <DataGridHeader title="Approval" />,
      enableSorting: false,
      cell: ({ row }) => (
        <StatusBadge tone={approvalTones[row.original.approval]}>
          {approvalLabels[row.original.approval]}
        </StatusBadge>
      ),
    },
    {
      accessorKey: "returnAmount",
      header: () => <DataGridHeader title="Return Amount" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatReturnAmount(row.original.returnAmount)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Actions for ${row.original.number}`}
                />
              }
            >
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(row.original)}>
                <EyeIcon />
                View
              </DropdownMenuItem>
              <DropdownMenuItem
                render={
                  <a
                    href={salesReturnPrintPath(row.original.id)}
                    target="_blank"
                    rel="noopener"
                  />
                }
              >
                <PrinterIcon />
                Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];
}
