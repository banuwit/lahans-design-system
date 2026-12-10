import type { Announcement } from "../types/announcement";
import type { AnnouncementStatus } from "./announcement-options";

/** `today` = `yyyy-MM-dd`. Draf → terjadwal → kedaluwarsa → aktif. */
export function announcementStatus(
  item: Pick<Announcement, "draft" | "publishDate" | "endDate">,
  today: string,
): AnnouncementStatus {
  if (item.draft) return "draft";
  if (item.publishDate > today) return "scheduled";
  if (item.endDate && item.endDate < today) return "expired";
  return "active";
}
