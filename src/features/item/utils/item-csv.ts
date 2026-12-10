import { parseCsv, toCsv } from "@/lib/csv";
import { itemSchema } from "../schemas/item.schema";
import type { ItemRefs } from "../hooks/use-item-refs";
import type { Item } from "../types/item";
import { applyItemChange } from "./item-change";

/**
 * Kolom file CSV, sama untuk template, export, dan import. `category` dan `brand`
 * ditulis sebagai kode (lihat tab Category/Brand), bukan id.
 */
const CSV_FIELDS = [
  "code",
  "name",
  "category",
  "brand",
  "unit",
  "price",
  "stock",
  "minStock",
  "status",
] as const satisfies readonly (keyof Item)[];

type CsvField = (typeof CSV_FIELDS)[number];

const exampleRow: Record<CsvField, string> = {
  code: "BRG.09.0001",
  name: "Contoh Item 250 g",
  category: "KOPI",
  brand: "LHN",
  unit: "PCS",
  price: "25000",
  stock: "100",
  minStock: "20",
  status: "active",
};

const NUMBER_FIELDS = new Set<CsvField>(["price", "stock", "minStock"]);

export const itemTemplateCsv = () =>
  toCsv([CSV_FIELDS, CSV_FIELDS.map((field) => exampleRow[field])]);

type Refs = Pick<ItemRefs, "brands" | "categories">;

export function itemsToCsv(rows: readonly Item[], { brands, categories }: Refs) {
  const code = (list: Refs["brands"], id: string) => list.find((row) => row.id === id)?.code ?? "";
  return toCsv([
    CSV_FIELDS,
    ...rows.map((row) =>
      CSV_FIELDS.map((field) =>
        field === "brand"
          ? code(brands, row.brand)
          : field === "category"
            ? code(categories, row.category)
            : String(row[field]),
      ),
    ),
  ]);
}

export type ItemImportResult =
  | { ok: true; records: Item[]; created: number; updated: number }
  | { ok: false; errors: string[] };

const MAX_ERRORS = 20;

/**
 * Membaca CSV import. Baris dengan kode item yang sudah ada meng-update record
 * itu; sisanya menjadi record baru. Semua baris harus valid (all-or-nothing).
 */
export function parseItemCsv(
  text: string,
  existing: readonly Item[],
  now: string,
  { brands, categories }: Refs,
): ItemImportResult {
  // Kode di CSV → id; kode tak dikenal dibiarkan kosong agar gagal validasi.
  const idOf = (list: Refs["brands"], code: string) =>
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
  const records: Item[] = [];
  let updated = 0;
  rows.forEach((cells, index) => {
    const line = index + 2; // baris 1 = header
    const value = (field: CsvField) => (cells[columns.indexOf(field)] ?? "").trim();
    const code = value("code").toUpperCase();
    const match = existing.find((item) => item.code === code);
    const parsed = itemSchema.safeParse({
      ...Object.fromEntries(
        CSV_FIELDS.map((field) => [
          field,
          NUMBER_FIELDS.has(field) ? (value(field) === "" ? NaN : Number(value(field))) : value(field),
        ]),
      ),
      brand: idOf(brands, value("brand")),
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
      errors.push(`Row ${line}: Item code ${parsed.data.code} appears more than once.`);
      return;
    }
    if (match) updated++;
    records.push(parsed.data);
  });

  if (errors.length === 0) {
    try {
      applyItemChange([...existing], { type: "import", records });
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
