import type { ColumnDef } from "@tanstack/react-table";
import { MapPinIcon } from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { AttendanceRecord } from "../types/attendance";
import { statusLabels, statusTones } from "../utils/attendance-format";

export function createAttendanceColumns({
  onLocate,
}: {
  onLocate: (employeeId: string) => void;
}): ColumnDef<DataGridFeatures, AttendanceRecord>[] {
  return [
    {
      id: "no",
      header: () => <DataGridHeader title="No" />,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.store.state.pagination;
        const position = table.getRowModel().rows.findIndex((item) => item.id === row.id);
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
      header: () => <DataGridHeader title="Employee" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex min-w-56 items-center gap-3">
          <PersonAvatar
            name={row.original.employee.name}
            src={row.original.checkIn?.photoUrl}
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
      header: () => <DataGridHeader title="Status" />,
      enableSorting: false,
      cell: ({ row }) => (
        <StatusBadge tone={statusTones[row.original.status]}>
          {statusLabels[row.original.status]}
        </StatusBadge>
      ),
    },
    {
      id: "position",
      accessorFn: (row) => row.employee.position,
      header: () => <DataGridHeader title="Position" />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-40">
          <p className="truncate">{row.original.employee.position}</p>
          <p className="text-xs text-muted-foreground">{row.original.employee.department}</p>
        </div>
      ),
    },
    {
      id: "branch",
      accessorFn: (row) => row.employee.branch,
      header: () => <DataGridHeader title="Branch" />,
      enableSorting: false,
      cell: ({ row }) => <span className="whitespace-nowrap">{row.original.employee.branch}</span>,
    },
    {
      id: "checkIn",
      accessorFn: (row) => row.checkIn?.time ?? "",
      header: () => <DataGridHeader title="Check-in" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.checkIn?.time ?? "–"}</span>
      ),
    },
    {
      accessorKey: "checkOut",
      header: () => <DataGridHeader title="Check-out" />,
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {row.original.checkOut ?? "–"}
        </span>
      ),
    },
    {
      id: "location",
      accessorFn: (row) => row.checkIn?.address ?? "",
      header: () => <DataGridHeader title="Location" />,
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
      cell: ({ row }) =>
        row.original.checkIn ? (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Show ${row.original.employee.name} on map`}
              onClick={(event) => {
                event.stopPropagation();
                onLocate(row.original.employee.id);
              }}
            >
              <MapPinIcon />
            </Button>
          </div>
        ) : null,
    },
  ];
}
