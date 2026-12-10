import { z } from "zod";

import {
  ANNOUNCEMENT_DELIVERIES,
  ANNOUNCEMENT_TARGET_KINDS,
} from "../utils/announcement-options";

const fileSchema = z.object({
  name: z.string().min(1),
  size: z.number(),
  /** Alamat gambar untuk pratinjau (aset mock atau data URL hasil unggah). */
  url: z.string().optional(),
});

export const announcementTargetSchema = z.object({
  kind: z.enum(ANNOUNCEMENT_TARGET_KINDS),
  /** Kosong untuk `all`. */
  value: z.string(),
});

export const announcementSchema = z
  .object({
    id: z.string().min(1),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    title: z
      .string()
      .trim()
      .min(1, "Required.")
      .max(150, "150 characters max."),
    /** Wajib saat terbit; draf boleh kosong. */
    body: z.string().trim().max(5000, "5,000 characters max."),
    targets: z.array(announcementTargetSchema),
    publishDate: z.iso.date("Pick a publish date."),
    /** Kosong = tampil tanpa batas waktu. */
    endDate: z.iso.date().or(z.literal("")),
    /** Disematkan di atas daftar pengumuman pegawai. */
    pinned: z.boolean(),
    /** Ditandai label merah dan dikirim sebagai notifikasi prioritas. */
    important: z.boolean(),
    /** Draf tidak terlihat oleh pegawai. */
    draft: z.boolean(),
    delivery: z.enum(ANNOUNCEMENT_DELIVERIES),
    /** Hanya metadata; berkas belum diunggah selama data masih mock. */
    attachments: z.array(fileSchema),
    banner: fileSchema.nullable(),
    /** `Employee.id` yang sudah membaca. */
    readBy: z.array(z.string()),
  })
  .superRefine((item, ctx) => {
    if (item.draft) return;
    if (!item.body)
      ctx.addIssue({ code: "custom", path: ["body"], message: "Required to publish." });
    if (item.targets.length === 0)
      ctx.addIssue({
        code: "custom",
        path: ["targets"],
        message: "Add at least one recipient target.",
      });
  })
  .refine((item) => !item.endDate || item.endDate >= item.publishDate, {
    path: ["endDate"],
    message: "End date can’t be before the publish date.",
  });
