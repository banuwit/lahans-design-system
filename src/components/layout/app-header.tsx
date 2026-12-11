"use client";

import type { ReactNode } from "react";

import { AppLogo } from "@/components/app-logo";
import { AppHeaderMenubar } from "@/components/layout/app-header-menubar";
import {
  AppHeaderActions,
  useScrolled,
} from "@/components/layout/app-sidebar-header";
import { AppSwitcher } from "@/components/layout/app-switcher";
import { useLayoutMode } from "@/components/layout/layout-mode";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { useEmbedded } from "@/components/window/window-store";

/**
 * App shell mode layout header (pengganti AppSidebar + AppSidebarHeader). Tidak floating:
 * menempel ke tepi layar. Bar atas (logo, pemilih app, aksi) memakai warna sidebar
 * aplikasi; menubar navigasi di bawahnya memakai permukaan header.
 * Mobile: sama seperti mode sidebar (bar atas terang, navigasi lewat MobileNavigationMenu).
 * Breadcrumb halaman tampil di page heading (lihat PageHeading).
 */
export function AppHeader({
  user,
  notifications,
}: {
  user: NavUserData;
  /** Slot tombol notifikasi (diisi dari layout agar layout shared tidak import feature). */
  notifications?: ReactNode;
}) {
  const mode = useLayoutMode();
  const scrolled = useScrolled();
  // Di dalam floating window mode layout dipaksa "header", tetapi shell tidak dirender.
  const embedded = useEmbedded();
  if (mode !== "header" || embedded) return null;

  return (
    <div
      data-slot="app-header-shell"
      data-header-shell
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-20 shrink-0"
    >
      <div
        data-slot="app-header"
        className="transition-[background-color,box-shadow] ease-linear md:border-b"
      >
        {/* md+: permukaan sewarna sidebar; token warna di dalamnya ikut (globals.css). */}
        <header
          data-slot="app-header-top"
          className="flex h-12 min-w-0 items-center gap-3 px-4 max-md:box-content max-md:gap-2 max-md:pt-[env(safe-area-inset-top)] md:bg-sidebar-surface"
        >
          <AppLogo preload className="w-20 shrink-0 md:hidden" />
          <AppLogo tone="white" className="w-24 shrink-0 max-md:hidden" />
          {/* Mobile: pemilih app di kanan, tepat sebelum notifikasi (sama dengan mode sidebar). */}
          <div className="flex min-w-0 max-md:ml-auto">
            <AppSwitcher />
          </div>
          <AppHeaderActions notifications={notifications} className="max-md:ml-0">
            {/* Mobile: menu akun ada di tab Account (MobileNavigationMenu). */}
            <div className="hidden md:contents">
              <NavUser user={user} />
            </div>
          </AppHeaderActions>
        </header>
        <AppHeaderMenubar />
      </div>
    </div>
  );
}
