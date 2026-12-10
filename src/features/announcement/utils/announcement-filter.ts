import type { AnnouncementRow } from "../types/announcement";
import {
  ANNOUNCEMENT_STATUSES,
  type AnnouncementStatus,
} from "./announcement-options";

export type AnnouncementFilters = {
  /** Judul atau isi. */
  query: string;
  /** Tab status aktif; selalu satu (tanpa "semua"), mengikuti referensi. */
  status: AnnouncementStatus;
};

export const emptyAnnouncementFilters: AnnouncementFilters = {
  query: "",
  status: "active",
};

function matchesQuery(row: AnnouncementRow, query: string) {
  const needle = query.trim().toLowerCase();
  return (
    !needle ||
    row.title.toLowerCase().includes(needle) ||
    row.body.toLowerCase().includes(needle)
  );
}

export function filterAnnouncements(
  rows: readonly AnnouncementRow[],
  filters: AnnouncementFilters,
) {
  return rows.filter(
    (row) => row.status === filters.status && matchesQuery(row, filters.query),
  );
}

/** Jumlah per status setelah pencarian diterapkan. */
export function countByStatus(
  rows: readonly AnnouncementRow[],
  query: string,
): Record<AnnouncementStatus, number> {
  const counts = Object.fromEntries(
    ANNOUNCEMENT_STATUSES.map((status) => [status, 0]),
  ) as Record<AnnouncementStatus, number>;
  for (const row of rows) if (matchesQuery(row, query)) counts[row.status]++;
  return counts;
}
