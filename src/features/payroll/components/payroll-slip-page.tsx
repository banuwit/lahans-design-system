"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  LockIcon,
  PlusIcon,
  PrinterIcon,
  Trash2Icon,
  UserMinusIcon,
} from "lucide-react";

import { CrudPage } from "@/components/crud/crud-page";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { branchLabels, gradeLabels } from "@/features/employee/utils/employee-options";
import { cn } from "@/lib/utils";
import { usePayroll } from "../hooks/use-payroll";
import type { PayrollLine, PayrollRow, PayrollSlip } from "../types/payroll";
import { dailyDeduction, slipTotals } from "../utils/payroll-calc";
import { formatNumber, formatRupiah, parseAmount } from "../utils/payroll-format";
import { batchPath, slipPath } from "../utils/payroll-options";
import { PayrollStatusBadge } from "./payroll-columns";
import { PayrollNotFound } from "./payroll-detail-page";
import { PayrollSlipSheet } from "./payroll-slip-sheet";

type LineList = "wages" | "allowances" | "deductions";

/** Editor slip gaji seorang pegawai dalam satu penggajian. */
export function PayrollSlipPage({ id, code }: { id: string; code: string }) {
  const { rows, ready, error, clearError, reload, commit } = usePayroll();
  const batch = rows.find((row) => row.id === id);
  const slip = batch?.slips.find((item) => item.employee.code === code);
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);

  function go(href: string) {
    if (dirty) setLeaveTo(href);
    else router.push(href);
  }

  return (
    <CrudPage
      title={slip?.employee.name ?? "Payslip"}
      currentPage="Payslip"
      backHref={batchPath(id)}
      onBack={(event) => {
        if (!dirty) return;
        event.preventDefault();
        setLeaveTo(batchPath(id));
      }}
    >
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            {error}
            <Button variant="outline" size="sm" onClick={reload}>
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!ready ? (
        <Skeleton className="h-96" />
      ) : !batch || !slip ? (
        <PayrollNotFound what="Payslip" />
      ) : (
        <SlipEditor
          key={`${code}-${batch.active}`}
          batch={batch}
          slip={slip}
          dirty={dirty}
          onDirtyChange={setDirty}
          onNavigate={go}
          onSave={(next) => {
            clearError();
            return commit({ type: "save-slip", id, slip: next });
          }}
          onRemove={() => {
            clearError();
            return commit({ type: "remove-slip", id, employeeId: slip.employeeId });
          }}
        />
      )}

      <AlertDialog open={!!leaveTo} onOpenChange={(open) => !open && setLeaveTo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>Unsaved changes to this payslip will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                const href = leaveTo;
                setDirty(false);
                setLeaveTo(null);
                if (href) router.push(href);
              }}
            >
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrudPage>
  );
}

function AmountInput({
  value,
  onChange,
  disabled,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        inputMode="numeric"
        className="pl-9 text-right tabular-nums"
        value={formatNumber(value)}
        disabled={disabled}
        onChange={(event) => onChange(parseAmount(event.target.value))}
        {...props}
      />
    </div>
  );
}

function SlipEditor({
  batch,
  slip,
  dirty,
  onDirtyChange,
  onNavigate,
  onSave,
  onRemove,
}: {
  batch: PayrollRow;
  slip: PayrollSlip;
  dirty: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onNavigate: (href: string) => void;
  onSave: (slip: PayrollSlip) => boolean;
  onRemove: () => boolean;
}) {
  const router = useRouter();
  const formId = useId();
  const [draft, setDraft] = useState(slip);
  const setDirty = onDirtyChange;
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const locked = batch.active;
  const totals = slipTotals(draft, batch.workDays);
  const daily = dailyDeduction(draft, batch.workDays);

  const index = batch.slips.findIndex((item) => item.employeeId === slip.employeeId);
  const prev = batch.slips[index - 1];
  const next = batch.slips[index + 1];

  function update(patch: Partial<PayrollSlip>) {
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
    setNotice("");
  }

  function setLine(list: LineList, at: number, patch: Partial<PayrollLine>) {
    update({ [list]: draft[list].map((line, i) => (i === at ? { ...line, ...patch } : line)) });
  }


  function save() {
    const blank = [...draft.wages, ...draft.allowances, ...draft.deductions].some(
      (line) => !line.label.trim(),
    );
    if (blank) return setNotice("Component name cannot be empty.");
    if (draft.absentDays > batch.workDays)
      return setNotice(`Absent days cannot exceed ${batch.workDays}.`);
    // BPJS otomatis disimpan sesuai hitungan terakhir.
    const saved: PayrollSlip = {
      ...draft,
      bpjsHealth: { ...draft.bpjsHealth, amount: totals.bpjsHealth },
      bpjsEmployment: { ...draft.bpjsEmployment, amount: totals.bpjsEmployment },
    };
    if (!onSave(saved)) return;
    setDraft({ ...saved, adjusted: true });
    setDirty(false);
    setNotice("Payslip updated.");
  }

  const lineRow = (list: LineList, line: PayrollLine, at: number, fixed = false) => (
    <div key={`${list}-${at}`} className="grid grid-cols-[minmax(0,1fr)_10rem_2.25rem] items-center gap-2">
      <Input
        aria-label="Component name"
        value={line.label}
        disabled={locked || fixed}
        onChange={(event) => setLine(list, at, { label: event.target.value })}
      />
      <AmountInput
        aria-label={`Amount for ${line.label}`}
        value={line.amount}
        disabled={locked}
        onChange={(amount) => setLine(list, at, { amount })}
      />
      {!locked && !fixed ? (
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive hover:text-destructive"
          aria-label={`Delete ${line.label}`}
          onClick={() => update({ [list]: draft[list].filter((_, i) => i !== at) })}
        >
          <Trash2Icon />
        </Button>
      ) : (
        <span />
      )}
    </div>
  );

  const bpjsRow = (key: "bpjsHealth" | "bpjsEmployment", label: string) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_10rem_2.25rem] items-center gap-2">
      <span className="text-sm">{label}</span>
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Checkbox
          checked={draft[key].manual}
          disabled={locked}
          onCheckedChange={(checked) =>
            update({ [key]: { amount: totals[key], manual: checked === true } })
          }
        />
        Manual input
      </label>
      <AmountInput
        aria-label={label}
        value={totals[key]}
        disabled={locked || !draft[key].manual}
        onChange={(amount) => update({ [key]: { amount, manual: true } })}
      />
      <span />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="font-mono">{slip.employee.code}</span>·<span>{slip.employee.position}</span>·
          <span>{gradeLabels[slip.employee.grade]}</span>
          {slip.employee.branch && <>·<span>{branchLabels[slip.employee.branch]}</span></>}
          <PayrollStatusBadge active={batch.active} />
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!prev}
            onClick={() => prev && onNavigate(slipPath(batch.id, prev.employee.code))}
          >
            <ChevronLeftIcon data-icon="inline-start" />
            Previous
          </Button>
          <span className="self-center text-sm text-muted-foreground tabular-nums">
            {index + 1} / {batch.slips.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!next}
            onClick={() => next && onNavigate(slipPath(batch.id, next.employee.code))}
          >
            Next
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>

      {locked && (
        <Alert>
          <LockIcon />
          <AlertDescription>
            This payroll run is active, so the payslip is view-only. Deactivate the payroll run on its detail
            page to edit it.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Field>
              <FieldLabel htmlFor={`${formId}-absent`}>Absent days</FieldLabel>
              <Input
                id={`${formId}-absent`}
                type="number"
                inputMode="numeric"
                min={0}
                max={batch.workDays}
                className="w-32 tabular-nums"
                value={draft.absentDays}
                disabled={locked}
                onChange={(event) =>
                  update({ absentDays: Math.max(0, Math.trunc(Number(event.target.value)) || 0) })
                }
              />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Total work days</span>
              <p className="text-sm">
                <b className="tabular-nums">
                  {batch.workDays - draft.absentDays}/{batch.workDays} days
                </b>{" "}
                <span className="text-muted-foreground">
                  (Present {batch.workDays - draft.absentDays} + Unexcused absence {draft.absentDays})
                </span>
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Net pay</span>
              <p className="text-2xl font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                {formatRupiah(totals.net)}
              </p>
            </div>
          </div>
          <Field>
            <FieldLabel htmlFor={`${formId}-note`}>Note</FieldLabel>
            <Textarea
              id={`${formId}-note`}
              maxLength={500}
              placeholder="Note for this payslip (optional)"
              value={draft.note}
              disabled={locked}
              onChange={(event) => update({ note: event.target.value })}
            />
          </Field>
          <ul className="list-disc pl-5 text-xs text-muted-foreground">
            <li>
              Deduction per absent day: {formatRupiah(daily)} (basic salary ÷ {batch.workDays} work days).
            </li>
            <li>Tax method: GROSS · Income tax (PPh 21) TER category A.</li>
          </ul>
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Earnings</CardTitle>
            {!locked && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => update({ allowances: [...draft.allowances, { label: "New component", amount: 0 }] })}
              >
                <PlusIcon data-icon="inline-start" />
                Add earning
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              Wages
            </p>
            {draft.wages.map((line, at) => lineRow("wages", line, at, at === 0))}
            <p className="mt-2 text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              Other allowances
            </p>
            {draft.allowances.length === 0 && (
              <p className="text-sm text-muted-foreground">No other allowances yet.</p>
            )}
            {draft.allowances.map((line, at) => lineRow("allowances", line, at))}
            <div className="mt-2 flex justify-between border-t pt-3 font-semibold">
              <span>Total earnings</span>
              <span className="tabular-nums">{formatRupiah(totals.earnings)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Deductions</CardTitle>
            {!locked && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => update({ deductions: [...draft.deductions, { label: "New deduction", amount: 0 }] })}
              >
                <PlusIcon data-icon="inline-start" />
                Add deduction
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {bpjsRow("bpjsHealth", "BPJS Health")}
            {bpjsRow("bpjsEmployment", "BPJS Employment")}
            <div className="grid grid-cols-[minmax(0,1fr)_10rem_2.25rem] items-center gap-2">
              <span className="text-sm">Income tax (PPh 21)</span>
              <AmountInput
                aria-label="Income tax (PPh 21)"
                value={draft.incomeTax}
                disabled={locked}
                onChange={(incomeTax) => update({ incomeTax })}
              />
              <span />
            </div>
            {draft.deductions.map((line, at) => lineRow("deductions", line, at))}
            <div className="grid grid-cols-[minmax(0,1fr)_10rem_2.25rem] items-center gap-2">
              <span className="text-sm text-muted-foreground">Unexcused absence deduction</span>
              <span className="pr-3 text-right text-sm text-destructive tabular-nums">
                {formatRupiah(totals.absenceDeduction)}
              </span>
              <span />
            </div>
            <div className="mt-2 flex justify-between border-t pt-3 font-semibold text-destructive">
              <span>Total deductions</span>
              <span className="tabular-nums">{formatRupiah(totals.deductions)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              BPJS is calculated automatically from basic salary (minus the attendance deduction). Check &quot;Manual
              input&quot; to enter it yourself; an amount of Rp 0 means the employee pays BPJS independently. Income tax
              (PPh 21) can be edited directly.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="sticky bottom-[calc(var(--mobile-nav-height,0px)+1rem)] z-10 shadow-lg">
        <CardContent className="flex flex-wrap items-center gap-3">
          <p className="font-semibold">
            Total net pay:{" "}
            <span className="text-emerald-700 tabular-nums dark:text-emerald-300">{formatRupiah(totals.net)}</span>
          </p>
          <p role="status" className={cn("text-sm", notice ? "text-primary-text" : "sr-only")}>
            {notice}
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            {!locked && (
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => setConfirmRemove(true)}
              >
                <UserMinusIcon data-icon="inline-start" />
                Remove
              </Button>
            )}
            <Button variant="outline" onClick={() => setPreview(true)}>
              <EyeIcon data-icon="inline-start" />
              View payslip
            </Button>
            <Button
              variant="outline"
              disabled={dirty}
              title={dirty ? "Save your changes before printing" : undefined}
              onClick={() => window.open(`${slipPath(batch.id, slip.employee.code)}/print`, "_blank")}
            >
              <PrinterIcon data-icon="inline-start" />
              Print payslip
            </Button>
            {!locked && (
              <Button disabled={!dirty} onClick={save}>
                <CheckIcon data-icon="inline-start" />
                Save payslip
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="sr-only">Payslip preview</DialogTitle>
          </DialogHeader>
          <PayrollSlipSheet batch={batch} slip={draft} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from payroll run?</AlertDialogTitle>
            <AlertDialogDescription>
              The payslip for {slip.employee.name} and its adjustments will be deleted from “{batch.title}”.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmRemove(false);
                if (onRemove()) {
                  setDirty(false);
                  router.push(batchPath(batch.id));
                }
              }}
            >
              Remove
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
