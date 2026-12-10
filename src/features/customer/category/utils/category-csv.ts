import { parseCsv, toCsv } from "@/lib/csv";
import { customerCategorySchema } from "../schemas/category.schema";
import type { CustomerCategory } from "../types/category";
import { applyCustomerCategoryChange } from "./category-change";

/** Kolom file CSV, sama untuk template, export, dan import. */
const CSV_FIELDS = ["code", "name", "description", "status"] as const satisfies readonly (keyof CustomerCategory)[];

type CsvField = (typeof CSV_FIELDS)[number];

const exampleRow: Record<CsvField, string> = {
  code: "RETAIL",
  name: "Contoh Category",
  description: "Deskripsi singkat (opsional).",
  status: "active",
};

export const customerCategoryTemplateCsv = () =>
  toCsv([CSV_FIELDS, CSV_FIELDS.map((field) => exampleRow[field])]);

export const customerCategoriesToCsv = (rows: readonly CustomerCategory[]) =>
  toCsv([CSV_FIELDS, ...rows.map((row) => CSV_FIELDS.map((field) => row[field]))]);

export type CustomerCategoryImportResult =
  | { ok: true; records: CustomerCategory[]; created: number; updated: number }
  | { ok: false; errors: string[] };

const MAX_ERRORS = 20;

/**
 * Membaca CSV import. Baris dengan kode customerCategory yang sudah ada meng-update record
 * itu; sisanya menjadi record baru. Semua baris harus valid (all-or-nothing).
 */
export function parseCustomerCategoryCsv(
  text: string,
  existing: readonly CustomerCategory[],
  now: string,
): CustomerCategoryImportResult {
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
  const records: CustomerCategory[] = [];
  let updated = 0;
  rows.forEach((cells, index) => {
    const line = index + 2; // baris 1 = header
    const value = (field: CsvField) => (cells[columns.indexOf(field)] ?? "").trim();
    const code = value("code").toUpperCase();
    const match = existing.find((customerCategory) => customerCategory.code === code);
    const parsed = customerCategorySchema.safeParse({
      ...Object.fromEntries(CSV_FIELDS.map((field) => [field, value(field)])),
      id: match?.id ?? crypto.randomUUID(),
      createdAt: match?.createdAt ?? now,
      updatedAt: now,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`Row ${line}, ${String(issue?.path[0] ?? "data")}: ${issue?.message}`);
      return;
    }
    if (records.some((customerCategory) => customerCategory.code === parsed.data.code)) {
      errors.push(`Row ${line}: Category code ${parsed.data.code} appears more than once.`);
      return;
    }
    if (match) updated++;
    records.push(parsed.data);
  });

  if (errors.length === 0) {
    try {
      applyCustomerCategoryChange([...existing], { type: "import", records });
    } catch (cause) {
      errors.push(cause instanceof Error ? cause.message : "Invalid data.");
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
