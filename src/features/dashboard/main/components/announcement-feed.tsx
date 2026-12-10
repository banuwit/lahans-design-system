"use client";

import { PinIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AnnouncementReadRate } from "@/features/announcement/components/announcement-read-rate";
import { useAnnouncements } from "@/features/announcement/hooks/use-announcements";
import { formatDate } from "@/features/announcement/utils/announcement-dates";
import {
  ANNOUNCEMENT_BASE_PATH,
  targetLabel,
} from "@/features/announcement/utils/announcement-options";

const limit = 5;

/**
 * Pengumuman yang sedang tayang: disematkan, lalu penting, lalu terbaru. Membaca lewat
 * useAnnouncements agar perubahan di halaman Pengumuman langsung terlihat.
 */
export function AnnouncementFeed() {
  const { rows, ready } = useAnnouncements();
  // rows sudah urut pinned → terbaru; sort stabil menaikkan yang penting di bawah pinned.
  const active = rows
    .filter((row) => row.status === "active")
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || Number(b.important) - Number(a.important));
  const visible = active.slice(0, limit);

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
      </CardHeader>
      <CardContent>
        {!ready ? (
          <div className="flex flex-col gap-4" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No announcements are live.{" "}
            <Link
              href={`${ANNOUNCEMENT_BASE_PATH}/new`}
              className="text-primary-text underline-offset-4 hover:underline"
            >
              Create an announcement
            </Link>
          </p>
        ) : (
          <ul className="-my-3 divide-y">
            {visible.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:gap-6"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex min-w-0 items-center gap-2">
                    {row.pinned && (
                      <PinIcon
                        aria-label="Pinned"
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                    )}
                    <Link
                      href={`${ANNOUNCEMENT_BASE_PATH}/${row.id}`}
                      className="truncate text-sm font-medium underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {row.title}
                    </Link>
                    {row.important && (
                      <Badge variant="destructive" className="shrink-0">
                        Important
                      </Badge>
                    )}
                  </div>
                  <p className="line-clamp-1 text-xs text-muted-foreground">{row.body}</p>
                  <p className="text-[0.6875rem] text-muted-foreground">
                    {formatDate(row.publishDate)}
                    {row.endDate ? ` – ${formatDate(row.endDate)}` : ""} ·{" "}
                    {row.targets.map(targetLabel).join(", ")}
                  </p>
                </div>
                <AnnouncementReadRate
                  title={`Read by ${row.readers.length} of ${row.recipients.length} recipients`}
                  read={row.readers.length}
                  total={row.recipients.length}
                  className="sm:mt-1 sm:w-36 sm:shrink-0"
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
