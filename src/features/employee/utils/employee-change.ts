import type { Employee, EmployeeChange } from "../types/employee";

/** Menerapkan perubahan ke daftar employee; melempar Error berisi pesan untuk pengguna. */
export function applyEmployeeChange(
  current: Employee[],
  change: EmployeeChange,
): Employee[] {
  if (change.type === "import") {
    const next = [...current];
    for (const record of change.records) {
      const index = next.findIndex((item) => item.id === record.id);
      if (index === -1) next.push(record);
      else next[index] = record;
    }
    return assertUnique(next);
  }
  const record = change.type === "save" ? change.record : null;
  const id = record?.id ?? (change.type === "delete" ? change.id : "");
  const existing = current.find((item) => item.id === id);
  if (change.type === "save" && change.isNew ? !!existing : !existing)
    throw new Error(
      "Record not found or ID already in use. Reload the list.",
    );
  if (
    change.type === "save" &&
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(
      "This record changed in another tab. Reopen the latest version before saving.",
    );
  const next = record
    ? change.type === "save" && change.isNew
      ? [...current, record]
      : current.map((item) => (item.id === id ? record : item))
    : current.filter((item) => item.id !== id);
  return assertUnique(next);
}

function assertUnique(next: Employee[]) {
  if (new Set(next.map((item) => item.employeeId)).size !== next.length)
    throw new Error("Employee ID is already in use. Use another value.");
  if (new Set(next.map((item) => item.email)).size !== next.length)
    throw new Error("Email is already in use. Use another value.");
  return next;
}
