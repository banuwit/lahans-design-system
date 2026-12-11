"use client";

import * as React from "react";

import { useAppNavigation } from "@/components/layout/app-navigation";
import { MenuSearch } from "@/components/layout/menu-search";
import { filterNavigation } from "@/components/layout/menu-search-tree";
import { NavMain } from "@/components/layout/nav-main";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { AppLogo } from "@/components/app-logo";
import { useLayoutMode } from "@/components/layout/layout-mode";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: NavUserData }) {
  const navigation = useAppNavigation();
  const { state, isMobile } = useSidebar();
  const layoutMode = useLayoutMode();
  const [query, setQuery] = React.useState("");
  // Sidebar diciutkan: pencarian lewat dialog, jadi menu tidak difilter.
  const filtering = query.trim() !== "" && (state === "expanded" || isMobile);
  const items = filtering ? filterNavigation(navigation, query) : navigation;
  const firstMatchUrl = filtering
    ? items[0]?.items.flatMap(function leaves(item): string[] {
        return item.items?.length ? item.items.flatMap(leaves) : [item.url];
      })[0]
    : undefined;

  // Mode layout header: navigasi pindah ke AppHeaderMenubar.
  if (layoutMode === "header") return null;

  return (
    <Sidebar variant="floating" collapsible="icon" {...props}>
      <SidebarHeader>
        {/* Logo saja (bukan tombol). Saat sidebar diciutkan ke ikon, logo mengecil. */}
        <div className="flex h-12 items-center px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <AppLogo
            tone="white"
            className="w-24 group-data-[collapsible=icon]:w-8"
          />
        </div>
        <MenuSearch
          query={query}
          onQueryChange={setQuery}
          firstMatchUrl={firstMatchUrl}
        />
      </SidebarHeader>
      <SidebarContent className="gap-0 group-data-[collapsible=icon]:overflow-y-auto">
        {filtering && items.length === 0 ? (
          <p
            role="status"
            className="px-4 py-6 text-center text-sm text-sidebar-foreground/80"
          >
            No menus found.
          </p>
        ) : (
          <NavMain items={items} expandAll={filtering} />
        )}
      </SidebarContent>
      <SidebarFooter>
        {/* Menu akun di footer; pemilih app ada di header (AppSidebarHeader). */}
        <NavUser user={user} placement="sidebar" />
      </SidebarFooter>
    </Sidebar>
  );
}
