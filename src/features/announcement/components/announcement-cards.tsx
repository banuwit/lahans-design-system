"use client";

import { addDays, format, parseISO } from "date-fns";
import {
  ArrowRightIcon,
  CalendarIcon,
  MegaphoneIcon,
  PinIcon,
} from "lucide-react";

import type { AnnouncementRow } from "../types/announcement";
import { formatDate } from "../utils/announcement-dates";
import { AnnouncementRowActions } from "./announcement-columns";

/** Terbit ≤ 3 hari lalu dianggap baru. */
const NEW_FOR_DAYS = 3;

/**
 * Tampilan kartu seperti halaman Pengumuman pegawai: banner, tanggal, judul,
 * cuplikan isi. Seluruh kartu membuka detail; menu aksi tetap tersedia.
 * Butuh `AnnouncementRowActionContext` dari induk.
 */
export function AnnouncementCards({
  rows,
  today,
  onOpen,
}: {
  rows: readonly AnnouncementRow[];
  today: string;
  onOpen: (row: AnnouncementRow) => void;
}) {
  const newSince = format(addDays(parseISO(today), -NEW_FOR_DAYS), "yyyy-MM-dd");

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => {
        const isNew =
          row.status === "active" &&
          row.publishDate >= newSince &&
          row.publishDate <= today;
        const sent = row.status === "active" || row.status === "expired";
        const percent = row.recipients.length
          ? Math.round(row.readRate * 100)
          : 0;

        return (
          <li
            key={row.id}
            className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow focus-within:ring-[3px] focus-within:ring-ring/50 hover:shadow-md"
          >
            <div className="relative grid h-36 place-items-center overflow-hidden bg-primary text-primary-foreground">
              {row.banner?.url ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- bisa data URL hasil unggah */}
                  <img
                    src={row.banner.url}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                  />
                  {/* Bayangan tipis agar badge tetap terbaca di atas gambar terang. */}
                  <div
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-12 bg-linear-to-b from-black/30 to-transparent"
                  />
                </>
              ) : (
                <>
                  {/* Gradasi di atas primary agar tetap mengikuti warna aplikasi aktif. */}
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-br from-black/30 via-transparent to-white/15"
                  />
                  <MegaphoneIcon
                    aria-hidden
                    className="relative size-9 -rotate-12"
                  />
                </>
              )}
              <div className="absolute inset-x-3 top-3 flex items-center gap-1.5">
                {isNew && (
                  <span className="rounded-full bg-background px-2 py-0.5 text-xs font-semibold text-foreground">
                    New
                  </span>
                )}
                {row.pinned && (
                  <span className="flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-xs font-medium">
                    <PinIcon aria-hidden className="size-3 fill-current" />
                    Pinned
                  </span>
                )}
                {row.important && (
                  <span className="ml-auto rounded-full bg-black/35 px-2 py-0.5 text-xs font-semibold">
                    Important
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <CalendarIcon aria-hidden className="size-3.5" />
                {formatDate(row.publishDate)}
              </p>
              <h3 className="line-clamp-2 font-semibold text-balance">
                {/* Tombol judul membentang ke seluruh kartu (stretched link). */}
                <button
                  type="button"
                  onClick={() => onOpen(row)}
                  className="text-left outline-none after:absolute after:inset-0 after:content-['']"
                >
                  {row.title}
                </button>
              </h3>
              <p className="line-clamp-3 text-sm text-muted-foreground">
                {row.body || "No content yet."}
              </p>

              <div className="mt-auto flex items-center gap-2 pt-3">
                <span
                  aria-hidden
                  className="flex items-center gap-1 text-sm font-semibold text-primary-text group-hover:underline"
                >
                  Read more
                  <ArrowRightIcon className="size-3.5" />
                </span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {sent ? `${percent}% read` : "Not sent yet"}
                </span>
                {/* Di atas stretched link agar menu tetap bisa diklik. */}
                <div className="relative z-10">
                  <AnnouncementRowActions row={row} />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
