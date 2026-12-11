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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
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
export function AppSwitcher({
  placement = "header",
}: {
  /** `sidebar`: tombol penuh di footer sidebar (menciut jadi swatch saat sidebar diciutkan). */
  placement?: "header" | "sidebar";
}) {
  const activeId = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_APP_ID);
  const active = findApp(activeId);

  useEffect(() => {
    const style = document.documentElement.style;
    for (const [name, value] of Object.entries(appThemeVariables(active))) {
      style.setProperty(name, value);
    }
  }, [active]);

  const inSidebar = placement === "sidebar";
  const menu = (
    <DropdownMenu>
      {inSidebar ? (
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size="lg"
              // Always on the hover surface, so the switcher reads as a control.
              className="bg-sidebar-accent text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center"
              tooltip={active.name}
              aria-label={`Switch application: ${active.name}`}
            />
          }
        >
          <Swatch
            color={active.sidebar.light}
            className="size-6 ring-white/70 transition-[width,height] group-data-[collapsible=icon]:size-4"
          />
          <span className="min-w-0 flex-1 truncate font-medium group-data-[collapsible=icon]:hidden">
            {active.name}
          </span>
          <ChevronsUpDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="min-w-0 gap-2 px-2 font-medium"
              aria-label={`Switch application: ${active.name}`}
            />
          }
        >
          <Swatch color={active.sidebar.light} />
          <span className="truncate">{active.name}</span>
          <ChevronsUpDownIcon className="text-muted-foreground" />
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        side={inSidebar ? "right" : "bottom"}
        align={inSidebar ? "end" : "end"}
        sideOffset={inSidebar ? 12 : 4}
        className="min-w-56"
      >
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

  return inSidebar ? (
    <SidebarMenu>
      <SidebarMenuItem>{menu}</SidebarMenuItem>
    </SidebarMenu>
  ) : (
    menu
  );
}
