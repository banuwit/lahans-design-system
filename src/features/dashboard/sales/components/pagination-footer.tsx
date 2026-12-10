import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Footer card daftar: rentang yang tampil dan tombol halaman sebelumnya/berikutnya. */
export function PaginationFooter({
  first,
  shown,
  total,
  page,
  pageCount,
  onPageChange,
}: {
  first: number;
  shown: number;
  total: number;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
      <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {first + 1}–{first + shown} of {total}
      </p>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next page"
          disabled={page === pageCount - 1}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}
