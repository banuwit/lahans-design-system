"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CircleCheckIcon,
  ClockIcon,
  DownloadIcon,
  PowerIcon,
  PowerOffIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersRoundIcon,
  WalletIcon,
} from "lucide-react";

import { CrudPage } from "@/components/crud/crud-page";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { SearchFilter } from "@/components/filter/search-filter";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { branchLabels, gradeLabels } from "@/features/employee/utils/employee-options";
import { downloadCsv, toCsv } from "@/lib/csv";
import { usePayroll } from "../hooks/use-payroll";
import type { PayrollRow } from "../types/payroll";
import { buildSlip, slipTotals } from "../utils/payroll-calc";
import { formatDate, formatPeriod, formatRupiah, formatRupiahShort } from "../utils/payroll-format";
import {
  PAYROLL_BASE_PATH,
  autoProcessLabels,
  scopeLabels,
  slipPath,
} from "../utils/payroll-options";
import { PayrollAddEmployeesDialog } from "./payroll-add-employees-dialog";
import { PayrollBatchConfirm, type PayrollBatchAction } from "./payroll-batch-confirm";
import { PayrollStatusBadge } from "./payroll-columns";
import {
  PayrollSlipActionContext,
  payrollSlipColumns,
  type PayrollSlipAction,
  type PayrollSlipRow,
} from "./payroll-slip-columns";
import { PayrollStatCards } from "./payroll-stat-cards";

export function PayrollNotFound({ what }: { what: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{what} not found</EmptyTitle>
        <EmptyDescription>It may have been deleted from this browser.</EmptyDescription>
      </EmptyHeader>
      <Button nativeButton={false} render={<Link href={PAYROLL_BASE_PATH} />}>
        Back to list
      </Button>
    </Empty>
  );
}

function exportDetail(batch: PayrollRow, rows: readonly PayrollSlipRow[]) {
  downloadCsv(
    `payroll-${batch.id}.csv`,
    toCsv([
      [
        "Employee ID", "Name", "Position", "Grade", "Branch", "Absent days",
        ...batch.slips[0]?.wages.map((line) => line.label) ?? [],
        "Other allowances", "Total earnings", "BPJS Health", "BPJS Employment",
        "Income tax (PPh 21)", "Other deductions", "Unexcused absence deduction", "Total deductions", "Net pay", "Notes",
      ],
      ...rows.map((row) => [
        row.employee.code,
        row.employee.name,
        row.employee.position,
        gradeLabels[row.employee.grade],
        row.employee.branch ? branchLabels[row.employee.branch] : "",
        String(row.absentDays),
        ...row.wages.map((line) => String(line.amount)),
        String(row.allowances.reduce((total, line) => total + line.amount, 0)),
        String(row.totals.earnings),
        String(row.totals.bpjsHealth),
        String(row.totals.bpjsEmployment),
        String(row.incomeTax),
        String(row.deductions.reduce((total, line) => total + line.amount, 0)),
        String(row.totals.absenceDeduction),
        String(row.totals.deductions),
        String(row.totals.net),
        row.note,
      ]),
    ]),
  );
}

/** Detail satu penggajian: parameter, aktivasi, dan daftar slip pegawai. */
export function PayrollDetailPage({ id }: { id: string }) {
  const { rows, employees, ready, error, clearError, reload, commit } = usePayroll();
  const router = useRouter();
  const batch = rows.find((row) => row.id === id);

  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<{ action: PayrollBatchAction; batch: PayrollRow } | null>(null);
  const [removing, setRemoving] = useState<PayrollSlipRow | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  const slipRows = useMemo<PayrollSlipRow[]>(
    () =>
      batch
        ? batch.slips.map((slip) => ({ ...slip, totals: slipTotals(slip, batch.workDays) }))
        : [],
    [batch],
  );
  const text = query.trim().toLowerCase();
  const visible = slipRows.filter(
    (row) =>
      !text ||
      row.employee.name.toLowerCase().includes(text) ||
      row.employee.code.toLowerCase().includes(text),
  );
  const candidates = batch
    ? employees.filter(
        (employee) =>
          employee.status === "active" &&
          !batch.slips.some((slip) => slip.employeeId === employee.id),
      )
    : [];

  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [pinning, setPinning] = useState<ColumnPinningState>({ start: [], end: [] });

  function ask(action: PayrollBatchAction) {
    if (!batch) return;
    clearError();
    setPending({ action, batch });
  }

  function confirmBatch() {
    if (!pending) return;
    const { action } = pending;
    const ok =
      action === "delete"
        ? commit({ type: "delete", id })
        : commit({ type: "activate", id, active: action === "activate" });
    if (!ok) return;
    setPending(null);
    if (action === "delete") router.push(PAYROLL_BASE_PATH);
    else
      setNotice(
        action === "activate"
          ? "Payroll activated. Employees can now download their payslips."
          : "Payroll deactivated. Payslips can be adjusted again.",
      );
  }

  const onSlipAction = (action: PayrollSlipAction, row: PayrollSlipRow) => {
    if (action === "view") router.push(slipPath(id, row.employee.code));
    else {
      clearError();
      setRemoving(row);
    }
  };

  const locked = batch?.active ?? true;

  return (
    <CrudPage
      title={batch?.title ?? "Payroll run details"}
      currentPage="Detail"
      actions={
        <>
          {batch && <PayrollStatusBadge active={batch.active} />}
          <Button variant="outline" nativeButton={false} render={<Link href={PAYROLL_BASE_PATH} />}>
            <ArrowLeftIcon data-icon="inline-start" />
            Back
          </Button>
          {batch &&
            (batch.active ? (
              <Button variant="outline" onClick={() => ask("deactivate")}>
                <PowerOffIcon data-icon="inline-start" />
                Deactivate
              </Button>
            ) : (
              <Button disabled={batch.slips.length === 0} onClick={() => ask("activate")}>
                <PowerIcon data-icon="inline-start" />
                Activate payroll
              </Button>
            ))}
        </>
      }
    >
      {error && !pending && !removing && !adding && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            {error}
            <Button variant="outline" size="sm" onClick={reload}>
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <p role="status" className={notice ? "text-sm text-primary-text" : "sr-only"}>
        {notice}
      </p>

      {!ready ? (
        <Skeleton className="h-96" />
      ) : !batch ? (
        <PayrollNotFound what="Payroll run" />
      ) : (
        <>
          <PayrollStatCards
            label="Payroll run summary"
            ready
            items={[
              { label: "Total employees", value: String(batch.employees), unit: "employees", icon: UsersRoundIcon, tone: "emerald" },
              { label: "Total net pay", value: formatRupiahShort(batch.totalNet), unit: "net", icon: WalletIcon, tone: "amber" },
              { label: "Work days", value: String(batch.workDays), unit: "days", icon: CalendarDaysIcon, tone: "sky" },
              { label: "Process date", value: formatDate(batch.processDate), icon: ClockIcon, tone: "violet" },
            ]}
          />

          {batch.active ? (
            <Alert>
              <CircleCheckIcon />
              <AlertTitle>Payroll run is active</AlertTitle>
              <AlertDescription>
                Employees can download their payslips. Deactivate the run to make changes.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
              <ClockIcon />
              <AlertTitle>Payroll run is not active yet</AlertTitle>
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                Employees cannot access their payslips yet. You can still add employees or adjust
                payslip details before activating the run.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Parameters &amp; automatic processing</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportDetail(batch, slipRows)}>
                <DownloadIcon data-icon="inline-start" />
                Export details (CSV)
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <dl className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <dt className="text-xs text-muted-foreground">Processing scope</dt>
                  <dd className="mt-1 text-sm font-medium">
                    {scopeLabels[batch.scope]}
                    {batch.scope === "branch" && batch.branch && `: ${branchLabels[batch.branch]}`}
                  </dd>
                  <dd className="mt-1 text-xs text-muted-foreground">
                    Grade:{" "}
                    {batch.grades.length
                      ? batch.grades.map((grade) => gradeLabels[grade]).join(", ")
                      : "All grades"}
                  </dd>
                </div>
                <div className="rounded-xl border bg-muted/30 p-4">
                  <dt className="text-xs text-muted-foreground">Period &amp; work days</dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums">
                    {formatPeriod(batch.periodStart, batch.periodEnd)}
                  </dd>
                  <dd className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {batch.workDays} work days · Processed {formatDate(batch.processDate)}
                  </dd>
                </div>
                <div className="rounded-xl border bg-muted/30 p-4">
                  <dt className="text-xs text-muted-foreground">Automatic processing</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {batch.autoProcess.length === 0 ? (
                      <span className="text-sm text-muted-foreground">None</span>
                    ) : (
                      batch.autoProcess.map((value) => (
                        <StatusBadge key={value} tone="emerald">
                          <CircleCheckIcon />
                          {autoProcessLabels[value]}
                        </StatusBadge>
                      ))
                    )}
                  </dd>
                </div>
              </dl>
              {!batch.active && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      clearError();
                      setAdding(true);
                    }}
                  >
                    <UserPlusIcon data-icon="inline-start" />
                    Add more employees
                  </Button>
                  <Button
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => ask("delete")}
                  >
                    <Trash2Icon data-icon="inline-start" />
                    Delete payroll run
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Employee payslips</CardTitle>
              <p className="text-sm text-muted-foreground">
                {batch.active
                  ? "Click an employee name to view their payslip details."
                  : "Click an employee name to view and adjust their payslip details."}
              </p>
            </CardHeader>
            <CardContent className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SearchFilter
                  defaultValue={query}
                  onValueChange={setQuery}
                  placeholder="Search name or employee ID..."
                  className="w-full sm:max-w-72"
                />
                <p className="text-sm text-muted-foreground">
                  Total net pay{" "}
                  <b className="text-foreground tabular-nums">{formatRupiah(batch.totalNet)}</b>
                </p>
              </div>
              <PayrollSlipActionContext value={{ locked, onAction: onSlipAction }}>
                <DataGridClient
                  columns={payrollSlipColumns}
                  data={visible}
                  getRowId={(row) => row.employeeId}
                  columnState={{
                    visibility,
                    order,
                    pinning,
                    onVisibilityChange: setVisibility,
                    onOrderChange: setOrder,
                    onPinningChange: setPinning,
                  }}
                  getRowProps={(row) => ({
                    onClick: (event) => {
                      if ((event.target as HTMLElement).closest("button, [role=menuitem]")) return;
                      onSlipAction("view", row);
                    },
                    className: "cursor-pointer",
                  })}
                  pagination="advance"
                  defaultPageSize={25}
                  pageSizeOptions={[10, 25, 50, 100]}
                  showVisibilityToggle={false}
                  showHeaderVisibilityToggle={false}
                  emptyTitle={text ? "No employees found" : "No payslips yet"}
                  emptyDescription={
                    text ? "Try a different name or employee ID." : "Add employees to this payroll run."
                  }
                />
              </PayrollSlipActionContext>
            </CardContent>
          </Card>

          <PayrollAddEmployeesDialog
            open={adding}
            onOpenChange={setAdding}
            candidates={candidates}
            error={error}
            onAdd={(picked) => {
              if (
                commit({
                  type: "add-slips",
                  id,
                  slips: picked.map((employee) => buildSlip(employee, batch.workDays)),
                })
              ) {
                setAdding(false);
                setNotice(`${picked.length} ${picked.length === 1 ? "employee" : "employees"} added to the payroll run.`);
              }
            }}
          />
        </>
      )}

      <PayrollBatchConfirm
        pending={pending}
        error={error}
        onConfirm={confirmBatch}
        onClose={() => setPending(null)}
      />

      <AlertDialog
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from payroll run?</AlertDialogTitle>
            <AlertDialogDescription>
              {removing
                ? `${removing.employee.name}'s payslip and its adjustments will be removed from this payroll run.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (removing && commit({ type: "remove-slip", id, employeeId: removing.employeeId })) {
                  setNotice(`${removing.employee.name} removed from the payroll run.`);
                  setRemoving(null);
                }
              }}
            >
              Remove
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrudPage>
  );
}
