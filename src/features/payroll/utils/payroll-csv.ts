import { parseCsv, toCsv } from "@/lib/csv";
import type { Employee } from "@/features/employee/types/employee";
import { payrollBatchSchema } from "../schemas/payroll.schema";
import type { PayrollBatch, PayrollRow } from "../types/payroll";
import { buildSlip } from "./payroll-calc";

const HEADERS = {
  period: "Period",
  title: "Title",
  status: "Status",
  employees: "Employees",
  processDate: "Process date",
  periodStart: "Work period start",
  periodEnd: "Work period end",
  workDays: "Work days",
  totalNet: "Total net pay",
} as const;

/** Kolom wajib saat import; sisanya (Status, Employees, Total net pay) hanya ringkasan export. */
const REQUIRED = [
  "period",
  "title",
  "processDate",
  "periodStart",
  "periodEnd",
  "workDays",
] as const;

/** CSV daftar penggajian; format yang sama dibaca kembali oleh `parsePayrollCsv`. */
export function payrollToCsv(rows: readonly PayrollRow[]) {
  return toCsv([
    Object.values(HEADERS),
    ...rows.map((row) => [
      row.id,
      row.title,
      row.active ? "Active" : "Inactive",
      String(row.employees),
      row.processDate,
      row.periodStart,
      row.periodEnd,
      String(row.workDays),
      String(row.totalNet),
    ]),
  ]);
}

export type PayrollCsvResult =
  | { ok: true; records: PayrollBatch[] }
  | { ok: false; errors: string[] };

/**
 * Membaca CSV menjadi penggajian baru (semua pegawai aktif, belum aktif).
 * Semua baris divalidasi dulu; satu baris salah membatalkan seluruh import.
 */
export function parsePayrollCsv(
  text: string,
  existingIds: ReadonlySet<string>,
  employees: readonly Employee[],
  now: string,
): PayrollCsvResult {
  const [header, ...lines] = parseCsv(text);
  if (!header || lines.length === 0)
    return { ok: false, errors: ["The file has no payroll rows."] };

  const columns = new Map(header.map((name, index) => [name.trim().toLowerCase(), index]));
  const missing = REQUIRED.filter((key) => !columns.has(HEADERS[key].toLowerCase()));
  if (missing.length > 0)
    return {
      ok: false,
      errors: [`Missing columns: ${missing.map((key) => HEADERS[key]).join(", ")}.`],
    };
  const cell = (row: string[], key: (typeof REQUIRED)[number]) =>
    row[columns.get(HEADERS[key].toLowerCase())!]?.trim() ?? "";

  const active = employees.filter((employee) => employee.status === "active");
  const errors: string[] = [];
  const records: PayrollBatch[] = [];
  const seen = new Set<string>();

  lines.forEach((row, index) => {
    const line = index + 2;
    const id = cell(row, "period");
    const workDays = Number(cell(row, "workDays"));
    const parsed = payrollBatchSchema.safeParse({
      id,
      title: cell(row, "title"),
      processDate: cell(row, "processDate"),
      periodStart: cell(row, "periodStart"),
      periodEnd: cell(row, "periodEnd"),
      workDays: Number.isFinite(workDays) ? workDays : 0,
      scope: "all",
      grades: [],
      branch: "",
      autoProcess: ["attendance", "overtime", "loan"],
      active: false,
      slips: active.map((employee) => buildSlip(employee, workDays)),
      createdAt: now,
      updatedAt: now,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`Row ${line}: ${issue?.path.join(".") || "data"} – ${issue?.message ?? "invalid."}`);
    } else if (existingIds.has(id) || seen.has(id)) {
      errors.push(`Row ${line}: a payroll run for period ${id} already exists.`);
    } else if (parsed.data.slips.length === 0) {
      errors.push(`Row ${line}: no active employees to include.`);
    } else {
      records.push(parsed.data);
    }
    seen.add(id);
  });

  return errors.length > 0 ? { ok: false, errors } : { ok: true, records };
}
