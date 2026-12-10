import type { Employee, EmployeeChange } from "../types/employee";

/** Menerapkan perubahan ke daftar employee; melempar Error berisi pesan untuk pengguna. */
export function applyEmployeeChange(
  current: Employee[],
  change: EmployeeChange,
): Employee[] {
  const record = change.type === "save" ? change.record : null;
  const id = record?.id ?? (change.type === "delete" ? change.id : "");
  const existing = current.find((item) => item.id === id);
  if (change.type === "save" && change.isNew ? !!existing : !existing)
    throw new Error(
      "Data tidak ditemukan atau ID sudah digunakan. Muat ulang daftar.",
    );
  if (
    change.type === "save" &&
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(
      "Data sudah berubah di tab lain. Buka ulang data terbaru sebelum menyimpan.",
    );
  const next = record
    ? change.type === "save" && change.isNew
      ? [...current, record]
      : current.map((item) => (item.id === id ? record : item))
    : current.filter((item) => item.id !== id);
  if (new Set(next.map((item) => item.employeeId)).size !== next.length)
    throw new Error("ID karyawan sudah digunakan. Gunakan nilai lain.");
  if (new Set(next.map((item) => item.email)).size !== next.length)
    throw new Error("Email sudah digunakan. Gunakan nilai lain.");
  return next;
}
