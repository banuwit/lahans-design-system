"use client";

import { MoonIcon, PanelLeftIcon, PanelRightIcon, SunIcon } from "lucide-react";
import { type ReactNode, useSyncExternalStore } from "react";

import { AppLogo } from "@/components/app-logo";
import { AppHeaderTitleSlot } from "@/components/layout/app-header-title";
import { AppSwitcher } from "@/components/layout/app-switcher";
import { useLayoutMode } from "@/components/layout/layout-mode";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  user: NavUserData;
  /** Slot tombol notifikasi (diisi dari layout agar layout shared tidak import feature). */
  notifications?: ReactNode;
};

export function AppHeaderActions({ user, notifications }: AppHeaderProps) {
  return (
    <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
      {notifications}
      {/* Pilihan disimpan di localStorage dan dipasang lagi oleh script di root layout. */}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle dark mode"
        title="Toggle dark mode"
        onClick={() => {
          const dark = document.documentElement.classList.toggle("dark");
          localStorage.setItem("lahans-theme", dark ? "dark" : "light");
        }}
      >
        <MoonIcon className="dark:hidden" />
        <SunIcon className="hidden dark:block" />
      </Button>
      {/* Mobile: menu akun ada di tab Account (MobileNavigationMenu). */}
      <div className="hidden md:contents">
        <NavUser user={user} />
      </div>
    </div>
  );
}

// Tombol buka/tutup sidebar: ikon panel-left saat sidebar terbuka,
// panel-right saat tertutup (desktop: expanded/collapsed, mobile: sheet).
function AppSidebarTrigger({ className }: { className?: string }) {
  const { state, isMobile, openMobile, toggleSidebar } = useSidebar();
  const open = isMobile ? openMobile : state === "expanded";
  const label = open ? "Collapse sidebar" : "Expand sidebar";

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-expanded={open}
      title={label}
      // aria-expanded marks the sidebar state for screen readers; no "active" fill for it.
      className={cn(
        "size-full rounded-full aria-expanded:bg-transparent aria-expanded:hover:bg-muted",
        className,
      )}
      onClick={toggleSidebar}
    >
      {open ? <PanelLeftIcon /> : <PanelRightIcon />}
    </Button>
  );
}

// Halaman di-scroll oleh window; true begitu konten bergeser dari posisi atas.
function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export function useScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 0,
    () => false,
  );
}

export function AppSidebarHeader({ user, notifications }: AppHeaderProps) {
  const scrolled = useScrolled();
  // Mode layout header: shell ini diganti AppHeader.
  if (useLayoutMode() === "header") return null;

  return (
    // Desktop: header floating seperti sidebar. Mobile (< md): menempel ke tepi layar,
    // tanpa radius, dengan ring 1px seperti card (globals.css).
    // Semua celah 16px (gap-4): tepi layar ke sidebar/header (p-4 sidebar, pt-4/pr-4 shell),
    // sidebar ke header (p-4 kanan sidebar), toggle ke header (gap-4), header ke konten (pt-4 AppBody).
    // Shell transparan: konten mengalir sampai ke bawah header. Saat halaman di-scroll
    // (data-scrolled), header menjadi semi-transparan dengan backdrop blur (globals.css).
    <div
      data-slot="app-sidebar-header-shell"
      data-header-shell
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-20 shrink-0 pt-4 pr-4 max-md:px-0 max-md:pt-0 md:flex md:items-center md:gap-4"
    >
      {/* Desktop: toggle sidebar punya card sendiri berbentuk lingkaran di kiri header
          (permukaan dan bayangan sama dengan header, lihat globals.css). */}
      <div
        data-slot="app-header-toggle"
        className="size-12 shrink-0 rounded-full transition-[background-color,box-shadow] ease-linear max-md:hidden"
      >
        <AppSidebarTrigger />
      </div>
      <header
        data-slot="app-header"
        className="flex h-12 min-w-0 shrink-0 items-center gap-2 rounded-xl px-4 md:flex-1 max-md:box-content max-md:rounded-none max-md:pt-[env(safe-area-inset-top)] transition-[width,height,background-color,box-shadow] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        {/* Mobile: sidebar diganti MobileNavigationMenu, jadi header memuat logo. */}
        <AppLogo preload className="w-20 md:hidden" />
        {/* Desktop: breadcrumb halaman (diisi PageHeading). Pemilih app ada di footer sidebar. */}
        <AppHeaderTitleSlot />
        {/* Mobile: tidak ada sidebar, jadi pemilih app tetap di header. */}
        <div className="min-w-0 md:hidden">
          <AppSwitcher />
        </div>
        <AppHeaderActions user={user} notifications={notifications} />
      </header>
    </div>
  );
}
