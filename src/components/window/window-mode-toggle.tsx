"use client";

import { AppWindowIcon } from "lucide-react";

import { headerControlBorder } from "@/components/layout/header-control";
import { Button } from "@/components/ui/button";
import { setWindowMode, useWindowState } from "@/components/window/window-store";
import { cn } from "@/lib/utils";

/**
 * Tombol header mode floating window. Aktif: klik menu (sidebar, menubar, pencarian)
 * membuka halaman di window, bukan berpindah halaman. Hanya md ke atas.
 * Aktif = terisi penuh warna primary; di bar atas mode layout header (yang sudah
 * berwarna aplikasi) dibalik: isi sewarna teks di atas primary (putih, atau gelap
 * untuk aplikasi ber-primary terang) dengan ikon berwarna aplikasi; di tema gelap
 * bar-nya gelap untuk semua aplikasi, jadi isinya selalu putih. Lencana
 * menunjukkan jumlah window terbuka, juga saat mode mati (window tersembunyi).
 */
export function WindowModeToggle() {
  const { enabled, windows } = useWindowState();
  const count = windows.length;
  const label = enabled
    ? "Turn off floating windows"
    : "Open menus in floating windows";

  return (
    <Button
      variant={enabled ? "default" : "ghost"}
      size="icon"
      aria-label={count > 0 ? `${label}, ${count} open` : label}
      title={label}
      aria-pressed={enabled}
      className={cn(
        "relative max-md:hidden",
        !enabled && headerControlBorder,
        enabled &&
          "in-data-[slot=app-header-top]:bg-primary-foreground in-data-[slot=app-header-top]:text-sidebar in-data-[slot=app-header-top]:hover:bg-primary-foreground/85 dark:in-data-[slot=app-header-top]:bg-sidebar-foreground dark:in-data-[slot=app-header-top]:hover:bg-sidebar-foreground/85",
      )}
      onClick={() => setWindowMode(!enabled)}
    >
      <AppWindowIcon />
      {count > 0 && (
        // Di bar atas lencana selalu gelap; ring sewarna bar memisahkannya dari tombol.
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[0.625rem] leading-none font-semibold text-white tabular-nums ring-2 ring-(--header-surface) dark:bg-zinc-100 dark:text-zinc-900 in-data-[slot=app-header-top]:bg-zinc-900! in-data-[slot=app-header-top]:text-white!"
        >
          {count}
        </span>
      )}
    </Button>
  );
}
