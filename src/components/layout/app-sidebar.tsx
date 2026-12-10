"use client";

import * as React from "react";

import { useAppNavigation } from "@/components/layout/app-navigation";
import { NavMain } from "@/components/layout/nav-main";
import { AppLogo } from "@/components/app-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const navigation = useAppNavigation();

  return (
    <Sidebar variant="floating" collapsible="icon" {...props}>
      <SidebarHeader>
        {/* Logo saja (bukan tombol). Saat sidebar diciutkan ke ikon, logo mengecil. */}
        <div className="flex h-12 items-center px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <AppLogo tone="white" className="w-24 group-data-[collapsible=icon]:w-8" />
        </div>
      </SidebarHeader>
      <SidebarContent className="gap-0 group-data-[collapsible=icon]:overflow-y-auto">
        <NavMain items={navigation} />
      </SidebarContent>
    </Sidebar>
  );
}
