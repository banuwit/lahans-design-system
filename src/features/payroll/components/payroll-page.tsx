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
  PlusIcon,
} from "lucide-react";

import { AppBody } from "@/components/app-body";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { PageHeading } from "@/components/page-heading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePayroll } from "../hooks/use-payroll";
import type { PayrollRow } from "../types/payroll";
import {
  emptyPayrollFilters,
  filterPayroll,
  hasPayrollFilters,
  type PayrollFilters,
} from "../utils/payroll-filter";
import { formatRupiahShort } from "../utils/payroll-format";
import { PAYROLL_BASE_PATH, batchPath } from "../utils/payroll-options";
import { PayrollBatchConfirm, type PayrollBatchAction } from "./payroll-batch-confirm";
import {
  PayrollRowActionContext,
  payrollColumns,
  type PayrollRowAction,
} from "./payroll-columns";
import { PayrollStatCards } from "./payroll-stat-cards";
import { PayrollDataActions } from "./payroll-data-actions";
import { PayrollToolbar } from "./payroll-toolbar";

/** Daftar penggajian bulanan (Proses Gaji). */
export function PayrollPage() {
  const { rows, employees, ready, error, clearError, reload, commit } = usePayroll();
  const router = useRouter();

  const [filters, setFilters] = useState<PayrollFilters>(emptyPayrollFilters);
  const filtered = hasPayrollFilters(filters);
  const visible = useMemo(() => filterPayroll(rows, filters), [rows, filters]);

  const [pending, setPending] = useState<{
    action: PayrollBatchAction;
    batch: PayrollRow;
  } | null>(null);
  const [notice, setNotice] = useState("");

  const onAction = (action: PayrollRowAction, row: PayrollRow) => {
    if (action === "view") return router.push(batchPath(row.id));
    clearError();
    setPending({
      action: action === "delete" ? "delete" : row.active ? "deactivate" : "activate",
      batch: row,
    });
  };

  function confirm() {
    if (!pending) return;
    const { action, batch } = pending;
    const ok =
      action === "delete"
        ? commit({ type: "delete", id: batch.id })
        : commit({ type: "activate", id: batch.id, active: action === "activate" });
    if (!ok) return;
    setNotice(
      action === "delete"
        ? `“${batch.title}” deleted.`
        : action === "activate"
          ? `“${batch.title}” activated. Employees can now download their payslips.`
          : `“${batch.title}” deactivated.`,
    );
    setPending(null);
  }

  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [pinning, setPinning] = useState<ColumnPinningState>({ start: [], end: ["actions"] });

  const active = rows.filter((row) => row.active).length;

  return (
    <AppBody>
      <PageHeading title="Payroll" currentPage="Payroll">
        <PayrollDataActions
          rows={rows}
          visible={visible}
          employees={employees}
          ready={ready}
          commit={commit}
        />
        <Button nativeButton={false} render={<Link href={`${PAYROLL_BASE_PATH}/new`} />}>
          <PlusIcon data-icon="inline-start" />
          Run payroll
        </Button>
      </PageHeading>

      {error && !pending && (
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

      <PayrollStatCards
        label="Payroll summary"
        ready={ready}
        items={[
          { label: "Payroll runs", value: String(rows.length), unit: "runs" },
          {
            label: "Employees paid",
            value: String(rows.reduce((total, row) => total + row.employees, 0)),
            unit: "payslips",
          },
          {
            label: "Total net pay",
            value: formatRupiahShort(rows.reduce((total, row) => total + row.totalNet, 0)),
          },
          { label: "Activated", value: `${active} / ${rows.length}`, unit: "runs" },
        ]}
      />

      <Card className="min-w-0 flex-1">
        <CardContent className="flex min-w-0 flex-1 flex-col gap-4">
          <PayrollToolbar rows={rows} value={filters} onValueChange={setFilters} />
          <PayrollRowActionContext value={onAction}>
            <DataGridClient
              fillHeight
              columns={payrollColumns}
              data={ready ? visible : []}
              getRowId={(row) => row.id}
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
                  // Klik pada menu aksi tidak ikut membuka detail.
                  if ((event.target as HTMLElement).closest("button, [role=menuitem]")) return;
                  onAction("view", row);
                },
                className: "cursor-pointer",
              })}
              pagination="advance"
              defaultPageSize={10}
              pageSizeOptions={[10, 25, 50]}
              // Kolom aksi selebar isinya, rapat ke tepi kanan di layar lebar.
              getHeaderProps={(columnId) =>
                columnId === "actions" ? { className: "w-px" } : {}
              }
              showVisibilityToggle={false}
              enableColumnOrdering
              enableColumnPinning
              showHeaderVisibilityToggle={false}
              emptyTitle={
                !ready
                  ? "Loading payroll runs…"
                  : filtered
                    ? "No payroll runs found"
                    : "No payroll runs yet"
              }
              emptyDescription={
                filtered
                  ? "Try a different search or change the filters."
                  : ready
                    ? "Select Run payroll to start this month’s payroll."
                    : undefined
              }
            />
          </PayrollRowActionContext>
        </CardContent>
      </Card>

      <PayrollBatchConfirm
        pending={pending}
        error={error}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </AppBody>
  );
}
