"use client";

import { createContext, useContext } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  PinIcon,
  PinOffIcon,
  Trash2Icon,
} from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeaderDropdown } from "@/components/data-grid/data-grid-header-dropdown";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AnnouncementRow } from "../types/announcement";
import { formatDate } from "../utils/announcement-dates";
import { targetLabel } from "../utils/announcement-options";
import { AnnouncementReadRate } from "./announcement-read-rate";

export type AnnouncementRowAction = "view" | "edit" | "pin" | "delete";

/** Aksi baris lewat context agar definisi kolom tetap konstan (pola CrudList). */
export const AnnouncementRowActionContext = createContext<
  (action: AnnouncementRowAction, row: AnnouncementRow) => void
>(() => {});

export function AnnouncementRowActions({ row }: { row: AnnouncementRow }) {
  const onAction = useContext(AnnouncementRowActionContext);
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for “${row.title}”`}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => onAction("view", row)}>
            <EyeIcon /> View details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAction("edit", row)}>
            <PencilIcon /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAction("pin", row)}>
            {row.pinned ? (
              <>
                <PinOffIcon /> Unpin
              </>
            ) : (
              <>
                <PinIcon /> Pin to top
              </>
            )}
          </DropdownMenuItem>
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

export const announcementColumns: ColumnDef<
  DataGridFeatures,
  AnnouncementRow
>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Title" />,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => (
      <div className="flex max-w-[28rem] min-w-64 items-center gap-2 font-medium">
        {row.original.pinned && (
          <PinIcon
            aria-label="Pinned"
            className="size-3.5 shrink-0 fill-current text-primary"
          />
        )}
        {row.original.important && (
          <StatusBadge tone="rose">Important</StatusBadge>
        )}
        <span className="truncate" title={row.original.title}>
          {row.original.title}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "publishDate",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Published" />,
    enableSorting: false,
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatDate(row.original.publishDate)}
      </span>
    ),
  },
  {
    accessorKey: "endDate",
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Ends" />,
    enableSorting: false,
    cell: ({ row }) =>
      row.original.endDate ? (
        <span className="whitespace-nowrap tabular-nums">
          {formatDate(row.original.endDate)}
        </span>
      ) : (
        <span className="whitespace-nowrap text-muted-foreground">
          No end date
        </span>
      ),
  },
  {
    id: "recipients",
    accessorFn: (row) => row.recipients.length,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Recipients" />,
    enableSorting: false,
    cell: ({ row }) => {
      const { targets, recipients } = row.original;
      return (
        <div className="min-w-32">
          <p className="whitespace-nowrap tabular-nums">
            {recipients.length} employees
          </p>
          <p className="text-xs whitespace-nowrap text-muted-foreground">
            {targets.length === 0
              ? "No target yet"
              : targets.length === 1
                ? targetLabel(targets[0])
                : `${targetLabel(targets[0])} +${targets.length - 1}`}
          </p>
        </div>
      );
    },
  },
  {
    id: "read",
    accessorFn: (row) => row.readRate,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Read" />,
    enableSorting: false,
    cell: ({ row }) =>
      row.original.status === "draft" || row.original.status === "scheduled" ? (
        <span className="whitespace-nowrap text-muted-foreground">
          Not sent yet
        </span>
      ) : (
        <AnnouncementReadRate
          read={row.original.readers.length}
          total={row.original.recipients.length}
          display="percent"
          className="w-36"
        />
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <AnnouncementRowActions row={row.original} />,
  },
];
