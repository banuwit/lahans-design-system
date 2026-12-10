"use client";

import { MoonIcon, PanelLeftIcon, PanelRightIcon, SunIcon } from "lucide-react";
import { type ReactNode, useSyncExternalStore } from "react";

import { AppSwitcher } from "@/components/layout/app-switcher";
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
      {/* TODO: theme belum dipersist; akan diatur oleh fitur preferences baru. */}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle dark mode"
        title="Toggle dark mode"
        onClick={() => document.documentElement.classList.toggle("dark")}
      >
        <MoonIcon className="dark:hidden" />
        <SunIcon className="hidden dark:block" />
      </Button>
      <NavUser user={user} />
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
      size="icon-sm"
      aria-label={label}
      aria-expanded={open}
      title={label}
      // aria-expanded marks the sidebar state for screen readers; no "active" fill for it.
      className={cn("aria-expanded:bg-transparent aria-expanded:hover:bg-muted", className)}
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

function useScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 0,
    () => false,
  );
}

export function AppSidebarHeader({ user, notifications }: AppHeaderProps) {
  const scrolled = useScrolled();

  return (
    // Header floating seperti sidebar. Celah ke sidebar 16px (8px padding sidebar + px-2),
    // celah ke konten 16px (py-4 AppBody); tepi luar 8px seperti sidebar.
    // Shell transparan: konten mengalir sampai ke bawah header. Saat halaman di-scroll
    // (data-scrolled), header menjadi semi-transparan dengan backdrop blur (globals.css).
    <div
      data-slot="app-sidebar-header-shell"
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-20 shrink-0 px-2 pt-2"
    >
      <header
        data-slot="app-header"
        className="flex h-12 shrink-0 items-center gap-2 rounded-lg px-3 transition-[width,height,background-color,box-shadow] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        <AppSidebarTrigger className="-ml-1" />
        <AppSwitcher />
        <AppHeaderActions user={user} notifications={notifications} />
      </header>
    </div>
  );
}
