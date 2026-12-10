"use client";

import { createContext, useContext } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PowerIcon,
  PowerOffIcon,
  Trash2Icon,
} from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderSort } from "@/components/data-grid/data-grid-header-sort";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PayrollRow } from "../types/payroll";
import { formatDate, formatRupiah } from "../utils/payroll-format";

export type PayrollRowAction = "view" | "toggle" | "delete";

/** Aksi baris lewat context agar definisi kolom tetap konstan (pola CrudList). */
export const PayrollRowActionContext = createContext<
  (action: PayrollRowAction, row: PayrollRow) => void
>(() => {});

export function PayrollStatusBadge({ active }: { active: boolean }) {
  return (
    <StatusBadge tone={active ? "emerald" : "amber"}>
      {active ? "Active" : "Inactive"}
    </StatusBadge>
  );
}

function PayrollRowActions({ row }: { row: PayrollRow }) {
  const onAction = useContext(PayrollRowActionContext);
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label={`Actions for “${row.title}”`} />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => onAction("view", row)}>
            <EyeIcon /> View details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAction("toggle", row)}>
            {row.active ? <PowerOffIcon /> : <PowerIcon />}
            {row.active ? "Deactivate" : "Activate"}
          </DropdownMenuItem>
          {!row.active && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onAction("delete", row)}>
                <Trash2Icon /> Delete payroll run
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const payrollColumns: ColumnDef<DataGridFeatures, PayrollRow>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <DataGridHeaderSort column={column} title="Period" />,
    cell: ({ row }) => (
      <span className="font-mono text-sm font-semibold">{row.original.id}</span>
    ),
  },
  {
    accessorKey: "title",
    header: () => <DataGridHeader title="Title" />,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex min-w-64 flex-col items-start gap-1">
        <span className="font-medium">{row.original.title}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <PayrollStatusBadge active={row.original.active} />
          {row.original.adjustedSlips > 0 && (
            <StatusBadge tone="blue">{row.original.adjustedSlips} payslips adjusted</StatusBadge>
          )}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "employees",
    header: ({ column }) => (
      <DataGridHeaderSort column={column} title="Employees" />
    ),
    cell: ({ row }) => <span className="tabular-nums">{row.original.employees}</span>,
  },
  {
    accessorKey: "processDate",
    header: ({ column }) => <DataGridHeaderSort column={column} title="Process date" />,
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatDate(row.original.processDate)}
      </span>
    ),
  },
  {
    accessorKey: "totalNet",
    header: ({ column }) => <DataGridHeaderSort column={column} title="Total net pay" />,
    cell: ({ row }) => (
      <span className="font-semibold whitespace-nowrap tabular-nums">
        {formatRupiah(row.original.totalNet)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <PayrollRowActions row={row.original} />,
  },
];
