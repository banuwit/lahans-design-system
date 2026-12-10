"use client";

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
import type { PayrollBatch } from "../types/payroll";

export type PayrollBatchAction = "activate" | "deactivate" | "delete";

const copy: Record<
  PayrollBatchAction,
  { title: string; body: (batch: PayrollBatch) => string; confirm: string }
> = {
  activate: {
    title: "Activate this payroll run?",
    body: (batch) =>
      `${batch.slips.length} employees will be able to download their payslips from “${batch.title}”. Payslips can’t be edited while the run is active.`,
    confirm: "Activate",
  },
  deactivate: {
    title: "Deactivate this payroll run?",
    body: (batch) =>
      `Employees can’t download payslips from “${batch.title}” until you activate it again.`,
    confirm: "Deactivate",
  },
  delete: {
    title: "Delete this payroll run?",
    body: (batch) =>
      `“${batch.title}” and its ${batch.slips.length} payslips will be permanently deleted.`,
    confirm: "Delete",
  },
};

/** Konfirmasi aktifkan / non-aktifkan / hapus penggajian. */
export function PayrollBatchConfirm({
  pending,
  error,
  onConfirm,
  onClose,
}: {
  pending: { action: PayrollBatchAction; batch: PayrollBatch } | null;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const text = pending ? copy[pending.action] : null;
  return (
    <AlertDialog
      open={!!pending}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{text?.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {pending && text ? text.body(pending.batch) : ""}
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
            variant={pending?.action === "activate" ? "default" : "destructive"}
            onClick={onConfirm}
          >
            {text?.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
