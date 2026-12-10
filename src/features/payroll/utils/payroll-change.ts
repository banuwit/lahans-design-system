import type { Employee } from "@/features/employee/types/employee";
import { payrollSeeds } from "@/mocks/payroll.mock";
import type { PayrollBatch, PayrollChange } from "../types/payroll";
import { buildSlip } from "./payroll-calc";
import { periodLabel } from "./payroll-format";

/** Penggajian awal dari seed mock dan data pegawai awal. */
export function seedPayroll(employees: readonly Employee[]): PayrollBatch[] {
  const active = employees.filter((employee) => employee.status === "active");
  return payrollSeeds.map(({ employees: count, ...seed }) => ({
    ...seed,
    grades: [],
    branch: "",
    autoProcess: ["attendance", "overtime", "loan"],
    slips: active.slice(0, count).map((employee) => buildSlip(employee, seed.workDays)),
    createdAt: `${seed.processDate}T08:00:00.000Z`,
    updatedAt: `${seed.processDate}T08:00:00.000Z`,
  }));
}

function find(list: readonly PayrollBatch[], id: string) {
  const batch = list.find((item) => item.id === id);
  if (!batch) throw new Error("Payroll run not found. It may have been deleted.");
  return batch;
}

/** Slip hanya bisa diubah selama penggajian belum aktif. */
function editable(list: readonly PayrollBatch[], id: string) {
  const batch = find(list, id);
  if (batch.active)
    throw new Error("This payroll run is active. Deactivate it before making changes.");
  return batch;
}

export function applyPayrollChange(
  list: readonly PayrollBatch[],
  change: PayrollChange,
  now: string,
): PayrollBatch[] {
  const update = (id: string, patch: (batch: PayrollBatch) => Partial<PayrollBatch>) =>
    list.map((batch) =>
      batch.id === id ? { ...batch, ...patch(batch), updatedAt: now } : batch,
    );

  switch (change.type) {
    case "create": {
      if (list.some((batch) => batch.id === change.record.id))
        throw new Error(`A payroll run for ${periodLabel(change.record.id)} already exists.`);
      if (change.record.slips.length === 0)
        throw new Error("No active employees match this payroll run.");
      return [{ ...change.record, createdAt: now, updatedAt: now }, ...list];
    }
    case "activate": {
      const batch = find(list, change.id);
      if (change.active && batch.slips.length === 0)
        throw new Error("Add at least one employee before activating.");
      return update(change.id, () => ({ active: change.active }));
    }
    case "delete": {
      editable(list, change.id);
      return list.filter((batch) => batch.id !== change.id);
    }
    case "add-slips": {
      const batch = editable(list, change.id);
      const existing = new Set(batch.slips.map((slip) => slip.employeeId));
      const added = change.slips.filter((slip) => !existing.has(slip.employeeId));
      return update(change.id, () => ({ slips: [...batch.slips, ...added] }));
    }
    case "save-slip": {
      const batch = editable(list, change.id);
      if (!batch.slips.some((slip) => slip.employeeId === change.slip.employeeId))
        throw new Error("Payslip not found in this payroll run.");
      return update(change.id, () => ({
        slips: batch.slips.map((slip) =>
          slip.employeeId === change.slip.employeeId
            ? { ...change.slip, adjusted: true }
            : slip,
        ),
      }));
    }
    case "remove-slip": {
      const batch = editable(list, change.id);
      return update(change.id, () => ({
        slips: batch.slips.filter((slip) => slip.employeeId !== change.employeeId),
      }));
    }
  }
}
