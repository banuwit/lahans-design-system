"use client";

import type { ReactNode } from "react";

import { SearchFilter } from "@/components/filter/search-filter";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { AnnouncementRow } from "../types/announcement";
import {
  countByStatus,
  type AnnouncementFilters,
} from "../utils/announcement-filter";
import {
  ANNOUNCEMENT_STATUSES,
  statusLabels,
  type AnnouncementStatus,
} from "../utils/announcement-options";

/** Cari + toggle status (kiri), `end` (kanan). */
export function AnnouncementToolbar({
  rows,
  ready,
  value,
  onValueChange,
  end,
}: {
  rows: readonly AnnouncementRow[];
  ready: boolean;
  value: AnnouncementFilters;
  onValueChange: (value: AnnouncementFilters) => void;
  end?: ReactNode;
}) {
  const counts = countByStatus(rows, value.query);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchFilter
        defaultValue={value.query}
        onValueChange={(query) => onValueChange({ ...value, query })}
        placeholder="Search title..."
        className="w-full sm:w-56"
      />
      {/* Toggle status bisa digulir menyamping di layar sempit. */}
      <div className="-mx-1 max-w-full overflow-x-auto px-1">
        <ToggleGroup
          aria-label="Announcement status"
          variant="outline"
          spacing={0}
          value={[value.status]}
          onValueChange={(values) => {
            // Klik ulang item aktif mengosongkan pilihan; abaikan agar selalu ada satu.
            const next = values[0] as AnnouncementStatus | undefined;
            if (next) onValueChange({ ...value, status: next });
          }}
        >
          {ANNOUNCEMENT_STATUSES.map((status) => (
            <ToggleGroupItem
              key={status}
              value={status}
              className="gap-1.5 aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
            >
              {statusLabels[status]}
              {ready && (
                <Badge
                  variant="secondary"
                  className="h-4.5 min-w-5 px-1.5 tabular-nums in-aria-pressed:bg-background"
                >
                  {counts[status]}
                </Badge>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {end && <div className="sm:ml-auto">{end}</div>}
    </div>
  );
}
