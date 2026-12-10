import { parseCsv, toCsv } from "@/lib/csv";
import { customerSchema } from "../schemas/customer.schema";
import type { CustomerRefs } from "../hooks/use-customer-refs";
import type { Customer } from "../types/customer";
import { applyCustomerChange } from "./customer-change";

/**
 * Kolom file CSV, sama untuk template, export, dan import. `outstanding` tidak
 * ikut karena dihitung dari piutang, bukan diisi manual. `type` dan `category`
 * ditulis sebagai kode (lihat tab Type/Category), bukan id.
 */
const CSV_FIELDS = [
  "code",
  "name",
  "type",
  "category",
  "branch",
  "region",
  "city",
  "salesman",
  "phone",
  "limitAmount",
  "status",
  "registeredAt",
] as const satisfies readonly (keyof Customer)[];

type CsvField = (typeof CSV_FIELDS)[number];

const exampleRow: Record<CsvField, string> = {
  code: "C.26.12.09001",
  name: "Contoh, Toko - Garut Kota",
  type: "GT",
  category: "RETAIL",
  branch: "Cabang Garut",
  region: "Jawa Barat",
  city: "Garut",
  salesman: "GRT-SLS-HRC-001",
  phone: "0812-3456-9001",
  limitAmount: "15000000",
  status: "active",
  registeredAt: "2026-12-01",
};

const NUMBER_FIELDS = new Set<CsvField>(["limitAmount"]);

export const customerTemplateCsv = () =>
  toCsv([CSV_FIELDS, CSV_FIELDS.map((field) => exampleRow[field])]);

type Refs = Pick<CustomerRefs, "types" | "categories">;

export function customersToCsv(rows: readonly Customer[], { types, categories }: Refs) {
  const code = (list: Refs["types"], id: string) => list.find((row) => row.id === id)?.code ?? "";
  return toCsv([
    CSV_FIELDS,
    ...rows.map((row) =>
      CSV_FIELDS.map((field) =>
        field === "type"
          ? code(types, row.type)
          : field === "category"
            ? code(categories, row.category)
            : String(row[field]),
      ),
    ),
  ]);
}

export type CustomerImportResult =
  | { ok: true; records: Customer[]; created: number; updated: number }
  | { ok: false; errors: string[] };

const MAX_ERRORS = 20;

/**
 * Membaca CSV import. Baris dengan kode customer yang sudah ada meng-update record
 * itu; sisanya menjadi record baru. Semua baris harus valid (all-or-nothing).
 */
export function parseCustomerCsv(
  text: string,
  existing: readonly Customer[],
  now: string,
  { types, categories }: Refs,
): CustomerImportResult {
  // Kode di CSV → id; kode tak dikenal dibiarkan kosong agar gagal validasi.
  const idOf = (list: Refs["types"], code: string) =>
    list.find((row) => row.code === code.toUpperCase())?.id ?? "";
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
  const records: Customer[] = [];
  let updated = 0;
  rows.forEach((cells, index) => {
    const line = index + 2; // baris 1 = header
    const value = (field: CsvField) => (cells[columns.indexOf(field)] ?? "").trim();
    const code = value("code").toUpperCase();
    const match = existing.find((item) => item.code === code);
    const parsed = customerSchema.safeParse({
      ...Object.fromEntries(
        CSV_FIELDS.map((field) => [
          field,
          NUMBER_FIELDS.has(field) ? (value(field) === "" ? NaN : Number(value(field))) : value(field),
        ]),
      ),
      // Excel membuang 0 di depan nomor HP; kembalikan.
      phone: value("phone").replace(/^8/, "08"),
      outstanding: match?.outstanding ?? 0,
      type: idOf(types, value("type")),
      category: idOf(categories, value("category")),
      id: match?.id ?? crypto.randomUUID(),
      createdAt: match?.createdAt ?? now,
      updatedAt: now,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`Row ${line}, ${String(issue?.path[0] ?? "data")}: ${issue?.message}`);
      return;
    }
    if (records.some((item) => item.code === parsed.data.code)) {
      errors.push(`Row ${line}: Customer code ${parsed.data.code} appears more than once.`);
      return;
    }
    if (match) updated++;
    records.push(parsed.data);
  });

  if (errors.length === 0) {
    try {
      applyCustomerChange([...existing], { type: "import", records });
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
