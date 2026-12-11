"use client";

import { createContext, useContext } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { EllipsisVerticalIcon, EyeIcon, UserMinusIcon } from "lucide-react";

import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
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
import { branchLabels, gradeLabels } from "@/features/employee/utils/employee-options";
import type { PayrollSlip, PayrollSlipTotals } from "../types/payroll";
import { formatRupiah } from "../utils/payroll-format";

export type PayrollSlipRow = PayrollSlip & { totals: PayrollSlipTotals };
export type PayrollSlipAction = "view" | "remove";

/** Aksi baris + status kunci penggajian lewat context agar kolom tetap konstan. */
export const PayrollSlipActionContext = createContext<{
  locked: boolean;
  onAction: (action: PayrollSlipAction, row: PayrollSlipRow) => void;
}>({ locked: true, onAction: () => {} });

function SlipActions({ row }: { row: PayrollSlipRow }) {
  const { locked, onAction } = useContext(PayrollSlipActionContext);
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label={`Actions for ${row.employee.name}'s payslip`} />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => onAction("view", row)}>
            <EyeIcon /> {locked ? "View payslip" : "Adjust payslip"}
          </DropdownMenuItem>
          {!locked && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onAction("remove", row)}>
                <UserMinusIcon /> Remove from payroll run
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

const money = (key: "earnings" | "deductions" | "net", title: string) =>
  ({
    id: key,
    accessorFn: (row) => row.totals[key],
    header: ({ column }) => (
      <DataGridHeaderDropdown column={column} title={title} />
    ),
    cell: ({ row }) => (
      <span
        className={
          key === "net"
            ? "font-semibold whitespace-nowrap tabular-nums"
            : key === "deductions"
              ? "whitespace-nowrap text-destructive tabular-nums"
              : "whitespace-nowrap tabular-nums"
        }
      >
        {key === "deductions" && row.original.totals.deductions > 0 && "−"}
        {formatRupiah(row.original.totals[key])}
      </span>
    ),
  }) satisfies ColumnDef<DataGridFeatures, PayrollSlipRow>;

export const payrollSlipColumns: ColumnDef<DataGridFeatures, PayrollSlipRow>[] = [
  {
    id: "code",
    accessorFn: (row) => row.employee.code,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Employee ID" />,
    cell: ({ row }) => <span className="font-mono text-sm">{row.original.employee.code}</span>,
  },
  {
    id: "name",
    accessorFn: (row) => row.employee.name,
    header: ({ column }) => <DataGridHeaderDropdown column={column} title="Employee name & position" />,
    cell: ({ row }) => {
      const { employee, adjusted } = row.original;
      return (
        <div className="min-w-56">
          <p className="flex items-center gap-2 font-medium text-primary-text">
            {employee.name}
            {adjusted && <StatusBadge tone="blue">Adjusted</StatusBadge>}
          </p>
          <p className="text-xs text-muted-foreground">
            {employee.position} · {gradeLabels[employee.grade]}
            {employee.branch && ` · ${branchLabels[employee.branch]}`}
          </p>
        </div>
      );
    },
  },
  money("earnings", "Total earnings"),
  money("deductions", "Total deductions"),
  money("net", "Net pay"),
  {
    id: "actions",
    header: () => <DataGridHeader title="" />,
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <SlipActions row={row.original} />,
  },
];
