"use client";

import { createContext, useContext } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CheckIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderDropdown } from "@/components/data-grid/data-grid-header-dropdown";
import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { LeaveRow } from "../types/leave";
import { formatDate, formatPeriod } from "../utils/leave-dates";
import {
  statusLabels,
  statusTones,
  typeDotClasses,
  typeLabels,
} from "../utils/leave-options";

export type LeaveRowAction = "view" | "approve" | "reject" | "edit" | "delete";

/** Aksi baris lewat context agar definisi kolom tetap konstan (pola CrudList). */
export const LeaveRowActionContext = createContext<
  (action: LeaveRowAction, row: LeaveRow) => void
>(() => {});

function LeaveRowActions({ row }: { row: LeaveRow }) {
  const onAction = useContext(LeaveRowActionContext);
  const pending = row.status === "pending";
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${row.employee.name}’s leave`}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => onAction("view", row)}>
            <EyeIcon /> View details
          </DropdownMenuItem>
          {pending && (
            <>
              <DropdownMenuItem onClick={() => onAction("approve", row)}>
                <CheckIcon /> Approve
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAction("reject", row)}>
                <XIcon /> Reject
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAction("edit", row)}>
                <PencilIcon /> Edit
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onAction("delete", row)}
          >
            <Trash2Icon /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const leaveColumns: ColumnDef<DataGridFeatures, LeaveRow>[] = [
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
    id: "employee",
    accessorFn: (row) => row.employee.name,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Employee" />,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex min-w-52 items-center gap-3">
        <PersonAvatar name={row.original.employee.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.employee.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {row.original.employee.code}
          </p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "type",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Type" />,
    enableSorting: false,
    cell: ({ row }) => (
      <span className="flex items-center gap-2 whitespace-nowrap">
        <span
          aria-hidden
          className={cn(
            "size-2 rounded-full",
            typeDotClasses[row.original.type],
          )}
        />
        {typeLabels[row.original.type]}
      </span>
    ),
  },
  {
    id: "period",
    accessorFn: (row) => row.startDate,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Period" />,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="min-w-40">
        <p className="whitespace-nowrap tabular-nums">
          {formatPeriod(row.original.startDate, row.original.endDate)}
        </p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {row.original.days} working {row.original.days === 1 ? "day" : "days"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "reason",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Reason" />,
    enableSorting: false,
    cell: ({ row }) => (
      <p
        className="max-w-64 min-w-44 truncate text-muted-foreground"
        title={row.original.reason}
      >
        {row.original.reason}
      </p>
    ),
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Status" />,
    enableSorting: false,
    cell: ({ row }) => (
      <StatusBadge tone={statusTones[row.original.status]}>
        {statusLabels[row.original.status]}
      </StatusBadge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Submitted" />,
    enableSorting: false,
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground tabular-nums">
        {formatDate(row.original.createdAt.slice(0, 10))}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <LeaveRowActions row={row.original} />,
  },
];
