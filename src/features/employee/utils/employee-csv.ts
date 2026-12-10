import { z } from "zod";

import { parseCsv, toCsv } from "@/lib/csv";
import { employeeSchema } from "../schemas/employee.schema";
import type { Employee } from "../types/employee";
import { applyEmployeeChange } from "./employee-change";

/** Kolom file CSV, sama untuk template, export, dan import. */
const CSV_FIELDS = [
  "employeeId",
  "name",
  "email",
  "phone",
  "division",
  "department",
  "position",
  "branch",
  "employmentType",
  "grade",
  "joinDate",
  "status",
] as const satisfies readonly (keyof Employee)[];

type CsvField = (typeof CSV_FIELDS)[number];

const exampleRow: Record<CsvField, string> = {
  employeeId: "LMN-9001",
  name: "Contoh Pegawai",
  email: "contoh.pegawai@lahanniaga.com",
  phone: "081234569001",
  division: "sales",
  department: "sales",
  position: "Sales Executive",
  branch: "garut",
  employmentType: "kontrak",
  grade: "staff",
  joinDate: "2026-01-05",
  status: "active",
};

export const employeeTemplateCsv = () =>
  toCsv([CSV_FIELDS, CSV_FIELDS.map((field) => exampleRow[field])]);

export const employeesToCsv = (rows: readonly Employee[]) =>
  toCsv([CSV_FIELDS, ...rows.map((row) => CSV_FIELDS.map((field) => row[field]))]);

export type EmployeeImportResult =
  | { ok: true; records: Employee[]; created: number; updated: number }
  | { ok: false; errors: string[] };

const MAX_ERRORS = 20;

/**
 * Membaca CSV import. Baris dengan Employee ID yang sudah ada meng-update record
 * itu; sisanya menjadi record baru. Semua baris harus valid (all-or-nothing).
 */
export function parseEmployeeCsv(
  text: string,
  existing: readonly Employee[],
  now: string,
): EmployeeImportResult {
  const [header, ...rows] = parseCsv(text);
  if (!header) return { ok: false, errors: ["The file is empty."] };
  const columns = header.map((name) => name.trim());
  const missing = CSV_FIELDS.filter((field) => !columns.includes(field));
  if (missing.length)
    return {
      ok: false,
      errors: [`Missing columns: ${missing.join(", ")}. Use the downloaded template.`],
    };
  if (!rows.length) return { ok: false, errors: ["The file has no data rows."] };

  const errors: string[] = [];
  const records: Employee[] = [];
  let updated = 0;
  rows.forEach((cells, index) => {
    const line = index + 2; // baris 1 = header
    const value = (field: CsvField) => (cells[columns.indexOf(field)] ?? "").trim();
    const employeeId = value("employeeId").toUpperCase();
    const match = existing.find((item) => item.employeeId === employeeId);
    // Excel membuang 0 di depan nomor HP; kembalikan.
    const phone = value("phone").replace(/^8/, "08");
    const parsed = employeeSchema.safeParse({
      ...Object.fromEntries(CSV_FIELDS.map((field) => [field, value(field)])),
      phone,
      id: match?.id ?? crypto.randomUUID(),
      createdAt: match?.createdAt ?? now,
      updatedAt: now,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`Row ${line}, ${String(issue?.path[0] ?? "data")}: ${issue?.message}`);
      return;
    }
    if (records.some((item) => item.employeeId === parsed.data.employeeId)) {
      errors.push(`Row ${line}: Employee ID ${parsed.data.employeeId} appears more than once.`);
      return;
    }
    if (match) updated++;
    records.push(parsed.data);
  });

  if (errors.length === 0) {
    // Cek bentrok dengan data yang ada (mis. email dipakai pegawai lain).
    try {
      applyEmployeeChange([...existing], { type: "import", records });
    } catch (cause) {
      errors.push(cause instanceof z.ZodError || !(cause instanceof Error) ? "Invalid data." : cause.message);
    }
  }
  if (errors.length > MAX_ERRORS)
    return {
      ok: false,
      errors: [...errors.slice(0, MAX_ERRORS), `…and ${errors.length - MAX_ERRORS} more.`],
    };
  return errors.length
    ? { ok: false, errors }
    : { ok: true, records, created: records.length - updated, updated };
}
