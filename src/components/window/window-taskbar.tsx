"use client";

import { ChevronsDownIcon, ChevronsUpIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  activateWindow,
  type AppWindowState,
  closeWindow,
  setAllMinimized,
} from "@/components/window/window-store";
import { cn } from "@/lib/utils";

/**
 * Taskbar mode floating window: satu tombol per window, urut sesuai dibuka. Klik
 * menampilkan window dan membawanya ke depan; klik window yang sedang aktif
 * me-minimize-nya. Kanan: minimize semua / tampilkan semua. Tinggi h-11 (44px) = ruang bawah di SidebarInset.
 */
export function WindowTaskbar({
  windows,
  focusedId,
  icons,
}: {
  windows: AppWindowState[];
  focusedId?: string;
  icons: Map<string, ReactNode>;
}) {
  const anyShown = windows.some((item) => !item.minimized);
  const allLabel = anyShown ? "Minimize all windows" : "Show all windows";

  return (
    <div
      data-slot="window-taskbar"
      role="toolbar"
      aria-label="Open windows"
      className="@container/taskbar pointer-events-auto flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-x border-t bg-card px-2 text-card-foreground"
    >
      {windows.map((item) => {
        const focused = item.id === focusedId;
        return (
          <div
            key={item.id}
            data-focused={focused || undefined}
            data-minimized={item.minimized || undefined}
            className={cn(
              "group/task relative flex h-8 max-w-52 min-w-0 shrink items-center rounded-lg text-sm transition-colors hover:bg-muted",
              "data-focused:bg-muted data-focused:ring-1 data-focused:ring-foreground/10",
              "data-minimized:text-muted-foreground",
            )}
          >
            <button
              type="button"
              aria-pressed={focused}
              title={item.minimized ? `${item.title} (minimized)` : item.title}
              onClick={() => activateWindow(item.id)}
              className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-lg pr-1 pl-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0"
            >
              {icons.get(item.menuUrl)}
              <span className="truncate font-medium">{item.title}</span>
            </button>
            <button
              type="button"
              aria-label={`Close ${item.title}`}
              title="Close"
              onClick={() => closeWindow(item.id)}
              // Taskbar sempit: tombol tutup hanya di window aktif, supaya judul terbaca.
              className="mr-1 flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 @max-xl/taskbar:group-[:not([data-focused])]/task:hidden"
            >
              <XIcon className="size-3.5" />
            </button>
            {/* Penanda di tepi bawah: panjang berwarna primary = window aktif, pendek abu =
                terbuka di belakang, tanpa penanda = di-minimize. */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-1/2 h-0.5 w-2 -translate-x-1/2 rounded-full bg-muted-foreground/50 transition-[width,background-color] group-data-focused/task:w-6 group-data-focused/task:bg-primary group-data-minimized/task:hidden motion-reduce:transition-none"
            />
          </div>
        );
      })}
      {/* Jalan cepat ke halaman di belakang window, dan kembali. */}
      <button
        type="button"
        aria-label={allLabel}
        title={allLabel}
        onClick={() => setAllMinimized(anyShown)}
        className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
      >
        {anyShown ? <ChevronsDownIcon /> : <ChevronsUpIcon />}
      </button>
    </div>
  );
}
