"use client";

import { useSyncExternalStore } from "react";

import {
  DEFAULT_LAYOUT_MODE,
  LAYOUT_MODE_STORAGE_KEY,
  type LayoutMode,
} from "@/components/layout/layout-mode-config";

const changedEvent = "layout-mode-changed";

// Sumber kebenaran di klien: <html data-layout>. Skrip inline mengisinya dari
// localStorage sebelum paint, jadi mode tetap berlaku walau storage diblokir.
function apply(mode: LayoutMode) {
  if (mode === "header") document.documentElement.dataset.layout = "header";
  else delete document.documentElement.dataset.layout;
}

function subscribe(notify: () => void) {
  // Tab lain mengganti mode: ikuti.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== LAYOUT_MODE_STORAGE_KEY) return;
    // Halaman di dalam floating window selalu tanpa shell (lihat embedScript).
    if (document.documentElement.dataset.embed) return;
    apply(event.newValue === "header" ? "header" : "sidebar");
    notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

/** Mode layout aktif. Saat prerender dan hydration: mode default (sidebar). */
export function useLayoutMode(): LayoutMode {
  return useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.dataset.layout === "header"
        ? "header"
        : "sidebar",
    () => DEFAULT_LAYOUT_MODE,
  );
}

export function setLayoutMode(mode: LayoutMode) {
  apply(mode);
  try {
    localStorage.setItem(LAYOUT_MODE_STORAGE_KEY, mode);
  } catch {
    // Storage diblokir: mode tetap berlaku sampai halaman dimuat ulang.
  }
  window.dispatchEvent(new Event(changedEvent));
}
