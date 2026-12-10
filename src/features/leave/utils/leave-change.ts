import type { LeaveChange, LeaveRequest } from "../types/leave";
import { rangesOverlap } from "./leave-dates";

const conflictMessage =
  "This request changed in another tab. Reopen the latest version before saving.";

/** Menerapkan perubahan ke daftar cuti; melempar Error berisi pesan untuk pengguna. */
export function applyLeaveChange(
  current: LeaveRequest[],
  change: LeaveChange,
  now: string,
): LeaveRequest[] {
  const id = change.type === "save" ? change.record.id : change.id;
  const existing = current.find((item) => item.id === id);

  if (change.type === "delete") {
    if (!existing) throw new Error("Request not found. Reload the list.");
    return current.filter((item) => item.id !== id);
  }

  if (change.type === "review") {
    if (!existing) throw new Error("Request not found. Reload the list.");
    if (existing.updatedAt !== change.expectedUpdatedAt)
      throw new Error(conflictMessage);
    if (existing.status !== "pending")
      throw new Error("This request was already reviewed. Reload the list.");
    if (change.decision === "rejected" && !change.note.trim())
      throw new Error(
        "Add a note so the employee knows why the request was rejected.",
      );
    const reviewed: LeaveRequest = {
      ...existing,
      status: change.decision,
      reviewNote: change.note.trim(),
      reviewedAt: now,
      updatedAt: now,
    };
    return current.map((item) => (item.id === id ? reviewed : item));
  }

  const { record, isNew } = change;
  if (isNew ? !!existing : !existing)
    throw new Error("Request not found or ID already in use. Reload the list.");
  if (
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(conflictMessage);
  if (existing && existing.status !== "pending")
    throw new Error("Only pending requests can be edited.");
  // Satu pegawai tidak boleh punya dua pengajuan aktif yang bertabrakan.
  const clash = current.find(
    (item) =>
      item.id !== record.id &&
      item.employeeId === record.employeeId &&
      item.status !== "rejected" &&
      rangesOverlap(
        item.startDate,
        item.endDate,
        record.startDate,
        record.endDate,
      ),
  );
  if (clash)
    throw new Error(
      `This employee already has ${clash.status === "approved" ? "approved" : "pending"} leave on ${clash.startDate === clash.endDate ? clash.startDate : `${clash.startDate} to ${clash.endDate}`}. Pick other dates.`,
    );
  return isNew
    ? [...current, record]
    : current.map((item) => (item.id === id ? record : item));
}
