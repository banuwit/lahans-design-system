import type { ColumnDef } from "@tanstack/react-table";
import { CameraIcon, MapPinIcon } from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderDropdown } from "@/components/data-grid/data-grid-header-dropdown";
import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { AttendanceRecord, CheckedInRecord } from "../types/attendance";
import { statusLabels, statusTones } from "../utils/attendance-format";

export function createAttendanceColumns({
  onLocate,
  onViewSelfie,
}: {
  onLocate: (employeeId: string) => void;
  onViewSelfie: (record: CheckedInRecord) => void;
}): ColumnDef<DataGridFeatures, AttendanceRecord>[] {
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
      id: "name",
      accessorFn: (row) => `${row.employee.name} ${row.employee.employeeId}`,
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Employee" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex min-w-56 items-center gap-3">
          <PersonAvatar
            name={row.original.employee.name}
            src={row.original.checkIn?.photoUrl}
            fallback="icon"
            size="lg"
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{row.original.employee.name}</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {row.original.employee.employeeId}
            </p>
          </div>
        </div>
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
      id: "branch",
      accessorFn: (row) => row.employee.branch,
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Branch" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {row.original.employee.branch}
        </span>
      ),
    },
    {
      id: "checkIn",
      accessorFn: (row) => row.checkIn?.time ?? "",
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Check-in" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span
          className={
            row.original.checkIn
              ? "font-medium text-emerald-700 tabular-nums dark:text-emerald-400"
              : "text-muted-foreground tabular-nums"
          }
        >
          {row.original.checkIn?.time ?? "–"}
        </span>
      ),
    },
    {
      accessorKey: "checkOut",
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Check-out" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span
          className={
            row.original.checkOut
              ? "font-medium text-red-700 tabular-nums dark:text-red-400"
              : "text-muted-foreground tabular-nums"
          }
        >
          {row.original.checkOut ?? "–"}
        </span>
      ),
    },
    {
      id: "location",
      accessorFn: (row) => row.checkIn?.address ?? "",
      header: ({ column }) => <DataGridHeaderDropdown column={column} title="Location" />,
      enableSorting: false,
      cell: ({ row }) => (
        <p className="max-w-56 min-w-40 truncate text-muted-foreground">
          {row.original.checkIn?.address ?? "–"}
        </p>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => {
        const { checkIn, employee } = row.original;
        const hasSelfie = !!checkIn?.photoUrl;
        return (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              disabled={!checkIn}
              aria-label={`Show ${employee.name} on map`}
              title="Show on map"
              onClick={() => onLocate(employee.id)}
            >
              <MapPinIcon
                className={
                  checkIn ? "text-emerald-600 dark:text-emerald-400" : undefined
                }
              />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              disabled={!hasSelfie}
              aria-label={`View selfie of ${employee.name}`}
              title={hasSelfie ? "View selfie" : "No selfie"}
              onClick={() => onViewSelfie(row.original as CheckedInRecord)}
            >
              <CameraIcon
                className={
                  hasSelfie ? "text-blue-600 dark:text-blue-400" : undefined
                }
              />
            </Button>
          </div>
        );
      },
    },
  ];
}
