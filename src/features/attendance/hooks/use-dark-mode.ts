"use client";

import { useSyncExternalStore } from "react";

// Tema aplikasi di-toggle lewat kelas `dark` pada <html> (lihat app-sidebar-header).
function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** `true` saat aplikasi memakai tema gelap. */
export function useDarkMode() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}
