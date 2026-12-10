"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Tanggal lokal hari ini sebagai `yyyy-MM-dd`. */
function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Tanggal hari ini (`yyyy-MM-dd`) di browser pengguna. Saat prerender bernilai
 * `""`, karena "hari ini" baru diketahui di klien.
 */
export function useToday() {
  return useSyncExternalStore(noopSubscribe, todayIso, () => "");
}
