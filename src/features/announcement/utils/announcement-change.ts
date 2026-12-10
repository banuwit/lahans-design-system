import type { Announcement, AnnouncementChange } from "../types/announcement";

const conflictMessage =
  "This announcement changed in another tab. Reopen the latest version before saving.";

/** Menerapkan perubahan ke daftar pengumuman; melempar Error berisi pesan untuk pengguna. */
export function applyAnnouncementChange(
  current: Announcement[],
  change: AnnouncementChange,
  now: string,
): Announcement[] {
  const id = change.type === "save" ? change.record.id : change.id;
  const existing = current.find((item) => item.id === id);

  if (change.type === "delete") {
    if (!existing) throw new Error("Announcement not found. Reload the list.");
    return current.filter((item) => item.id !== id);
  }

  if (change.type === "pin") {
    if (!existing) throw new Error("Announcement not found. Reload the list.");
    return current.map((item) =>
      item.id === id
        ? { ...item, pinned: change.pinned, updatedAt: now }
        : item,
    );
  }

  const { record, isNew } = change;
  if (isNew ? !!existing : !existing)
    throw new Error(
      "Announcement not found or ID already in use. Reload the list.",
    );
  if (
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(conflictMessage);
  return isNew
    ? [record, ...current]
    : current.map((item) => (item.id === id ? record : item));
}
