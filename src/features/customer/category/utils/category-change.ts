import type { CustomerCategory, CustomerCategoryChange } from "../types/category";

/** Menerapkan perubahan ke daftar customerCategory; melempar Error berisi pesan untuk pengguna. */
export function applyCustomerCategoryChange(current: CustomerCategory[], change: CustomerCategoryChange): CustomerCategory[] {
  if (change.type === "import") {
    const next = [...current];
    for (const record of change.records) {
      const index = next.findIndex((item) => item.id === record.id);
      if (index === -1) next.push(record);
      else next[index] = record;
    }
    return assertUnique(next);
  }
  const id = change.type === "save" ? change.record.id : change.id;
  const existing = current.find((item) => item.id === id);
  if (change.type === "save" && change.isNew ? !!existing : !existing)
    throw new Error("Record not found or ID already in use. Reload the list.");
  if (change.type === "delete" && change.usedBy > 0)
    throw new Error(`This category is still used by ${change.usedBy} customer(s). Move them first.`);
  if (
    change.type === "save" &&
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(
      "This record changed in another tab. Reopen the latest version before saving.",
    );
  const next =
    change.type === "delete"
      ? current.filter((item) => item.id !== id)
      : change.isNew
        ? [...current, change.record]
        : current.map((item) => (item.id === id ? change.record : item));
  return assertUnique(next);
}

function assertUnique(next: CustomerCategory[]) {
  if (new Set(next.map((item) => item.code)).size !== next.length)
    throw new Error("Category code is already in use. Use another value.");
  if (new Set(next.map((item) => item.name.toLowerCase())).size !== next.length)
    throw new Error("Category name is already in use. Use another value.");
  return next;
}
