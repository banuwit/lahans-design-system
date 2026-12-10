import type { z } from "zod";

import type {
  announcementSchema,
  announcementTargetSchema,
} from "../schemas/announcement.schema";
import type { AnnouncementStatus } from "../utils/announcement-options";

export type AnnouncementTarget = z.infer<typeof announcementTargetSchema>;
export type Announcement = z.infer<typeof announcementSchema>;

export type AnnouncementChange =
  | {
      type: "save";
      record: Announcement;
      isNew: boolean;
      expectedUpdatedAt?: string;
    }
  | { type: "delete"; id: string }
  | { type: "pin"; id: string; pinned: boolean };

/** Baris tampilan: pengumuman + status dan jangkauan yang sudah dihitung. */
export type AnnouncementRow = Announcement & {
  status: AnnouncementStatus;
  /** `Employee.id` penerima aktif sesuai audiens. */
  recipients: string[];
  /** Penerima yang sudah membaca. */
  readers: string[];
  /** 0–1; 0 saat belum ada penerima. */
  readRate: number;
};
