import { AppLogo } from "@/components/app-logo";
import { branchLabels, gradeLabels } from "@/features/employee/utils/employee-options";
import type { PayrollBatch, PayrollSlip } from "../types/payroll";
import { slipTotals } from "../utils/payroll-calc";
import { formatPeriod, formatRupiah, periodLabel } from "../utils/payroll-format";

function Rows({ rows }: { rows: [string, number][] }) {
  return (
    <dl className="flex flex-col gap-1.5 text-sm">
      {rows.map(([label, amount], index) => (
        <div key={`${label}-${index}`} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{formatRupiah(amount)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Lembar slip gaji yang dilihat pegawai; dipakai di pratinjau dan halaman cetak. */
export function PayrollSlipSheet({
  batch,
  slip,
}: {
  batch: Pick<PayrollBatch, "id" | "periodStart" | "periodEnd" | "workDays">;
  slip: PayrollSlip;
}) {
  const totals = slipTotals(slip, batch.workDays);
  const { employee } = slip;
  return (
    <article className="flex flex-col gap-5 text-foreground">
      <header className="flex items-start justify-between gap-4 border-b pb-4">
        <AppLogo className="w-28" />
        <div className="text-right">
          <h2 className="text-lg font-semibold">Payslip</h2>
          <p className="text-sm text-muted-foreground">{periodLabel(batch.id)}</p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {(
          [
            ["Name", employee.name],
            ["Employee ID", employee.code],
            ["Position", employee.position],
            ["Grade", gradeLabels[employee.grade]],
            ["Branch", employee.branch ? branchLabels[employee.branch] : "—"],
            ["Work period", formatPeriod(batch.periodStart, batch.periodEnd)],
            ["Attendance", `${batch.workDays - slip.absentDays}/${batch.workDays} days`],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 sm:grid-cols-2 print:grid-cols-2">
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Earnings</h3>
          <Rows rows={[...slip.wages, ...slip.allowances].filter((line) => line.amount > 0).map((line) => [line.label, line.amount])} />
          <div className="flex justify-between border-t pt-2 text-sm font-semibold">
            <span>Total earnings</span>
            <span className="tabular-nums">{formatRupiah(totals.earnings)}</span>
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-destructive">Deductions</h3>
          <Rows
            rows={(
              [
                ["BPJS Health", totals.bpjsHealth],
                ["BPJS Employment", totals.bpjsEmployment],
                ["Income tax (PPh 21)", slip.incomeTax],
                ...slip.deductions.map((line) => [line.label, line.amount] as [string, number]),
                ["Unexcused absence deduction", totals.absenceDeduction],
              ] as [string, number][]
            ).filter(([, amount]) => amount > 0)}
          />
          <div className="flex justify-between border-t pt-2 text-sm font-semibold">
            <span>Total deductions</span>
            <span className="tabular-nums">{formatRupiah(totals.deductions)}</span>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 dark:bg-emerald-950">
        <span className="font-semibold">Total net pay</span>
        <span className="text-xl font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
          {formatRupiah(totals.net)}
        </span>
      </div>
      {slip.note && <p className="text-sm text-muted-foreground">Note: {slip.note}</p>}
    </article>
  );
}
