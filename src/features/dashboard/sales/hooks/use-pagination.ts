"use client";

import { useState } from "react";

/** Halaman daftar di klien. Daftar boleh menyusut; halaman selalu dijaga tetap valid. */
export function usePagination<T>(items: readonly T[], pageSize: number) {
  const [requestedPage, setPage] = useState(0);
  const pageCount = Math.max(Math.ceil(items.length / pageSize), 1);
  const page = Math.min(requestedPage, pageCount - 1);
  const first = page * pageSize;
  const rows = items.slice(first, first + pageSize);
  return { rows, page, pageCount, first, total: items.length, setPage };
}
