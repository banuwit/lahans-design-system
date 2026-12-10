"use client";

import { MoonIcon, SunIcon } from "lucide-react";

import { MenuSearch } from "@/components/layout/menu-search";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeaderActions({
  user,
  showSearch = false,
  searchIconOnly = false,
}: {
  user: NavUserData;
  showSearch?: boolean;
  searchIconOnly?: boolean;
}) {
  return (
    <div className="ml-auto flex items-center gap-1 sm:gap-2">
      {showSearch && <MenuSearch iconOnly={searchIconOnly} />}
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

export function AppSidebarHeader({ user }: { user: NavUserData }) {
  return (
    <div
      data-slot="app-sidebar-header-shell"
      className="sticky top-0 z-20 shrink-0"
    >
      <header
        data-slot="app-header"
        className="border-b flex h-12 shrink-0 items-center gap-2 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        <SidebarTrigger className="-ml-1" />
        <MenuSearch />
        <AppHeaderActions user={user} />
      </header>
    </div>
  );
}
