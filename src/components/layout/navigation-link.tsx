"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { openWindow, useWindowModeActive } from "@/components/window/window-store";

/**
 * Link menu navigasi (sidebar, menubar). Saat mode floating window aktif, klik biasa
 * membuka halaman di window; klik dengan tombol modifier tetap perilaku browser
 * (tab/jendela baru). Mode mati: Link biasa.
 */
export function NavigationLink({
  href,
  menuTitle,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Judul menu, dipakai sebagai judul window. */
  menuTitle: string;
}) {
  const windowMode = useWindowModeActive();

  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (
          !windowMode ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        // Klik kedua dari klik ganda diabaikan, supaya tidak membuka dua window.
        if (event.detail < 2) openWindow({ url: href, title: menuTitle });
      }}
    />
  );
}
