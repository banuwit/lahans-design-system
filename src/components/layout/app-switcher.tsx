"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

import {
  APP_STORAGE_KEY,
  APPS,
  appThemeVariables,
  DEFAULT_APP_ID,
  findApp,
} from "@/components/layout/app-switcher-config";
import { headerControlBorder } from "@/components/layout/header-control";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const changedEvent = "active-app-changed";

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === APP_STORAGE_KEY || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(APP_STORAGE_KEY) ?? DEFAULT_APP_ID;
  } catch {
    return DEFAULT_APP_ID;
  }
}

function selectApp(id: string) {
  try {
    localStorage.setItem(APP_STORAGE_KEY, id);
  } catch {
    // Storage tidak tersedia: warna tetap berganti untuk sesi ini lewat event.
  }
  window.dispatchEvent(new Event(changedEvent));
}

function Swatch({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="app-swatch"
      className={cn("size-3 shrink-0 rounded-full ring-1 ring-black/10 ring-inset", className)}
      style={{ backgroundColor: color }}
    />
  );
}

/**
 * Dropdown pemilih aplikasi. Aplikasi aktif menentukan primary color seluruh UI
 * (lihat app-switcher-config.ts); pilihan disimpan di localStorage.
 */
export function AppSwitcher() {
  const activeId = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_APP_ID);
  const active = findApp(activeId);

  useEffect(() => {
    // Selalu dari pilihan tersimpan, bukan dari `active`: saat hydration `active` masih
    // aplikasi default, dan menerapkannya menimpa warna yang sudah dipasang skrip inline.
    // Di dalam floating window komponen ini langsung dilepas setelah hydration, jadi
    // warna default itu tidak pernah dikoreksi.
    const app = findApp(snapshot());
    const style = document.documentElement.style;
    for (const [name, value] of Object.entries(appThemeVariables(app))) {
      style.setProperty(name, value);
    }
    // Halaman login memilih tampilannya dari atribut ini (lihat appIdScript).
    document.documentElement.dataset.app = app.id;
  }, [active]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            // Bar atas mode layout header (md+): selalu di permukaan hover, supaya terbaca
            // sebagai kontrol di atas warna aplikasi. Di header terang: hanya saat hover.
            className={cn(
              "min-w-0 gap-2 px-2 font-medium text-foreground md:in-data-[slot=app-header-top]:bg-muted",
              headerControlBorder,
            )}
            aria-label={`Switch application: ${active.name}`}
            title={active.name}
          />
        }
      >
        <Swatch color={active.sidebar.light} />
        {/* Header mode sidebar (@container/header) yang sempit di desktop: swatch saja. */}
        <span className="truncate md:@max-xl/header:hidden">{active.name}</span>
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" sideOffset={4} className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Applications</DropdownMenuLabel>
          {APPS.map((app) => (
            <DropdownMenuItem
              key={app.id}
              onClick={() => selectApp(app.id)}
              className="gap-3 py-2"
            >
              <Swatch color={app.sidebar.light} className="size-4" />
              <span className="min-w-0 flex-1 truncate font-medium">{app.name}</span>
              {app.id === active.id && <CheckIcon className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
