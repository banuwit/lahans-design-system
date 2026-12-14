"use client";


import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { setLayoutMode, useLayoutMode } from "@/components/layout/layout-mode";
import type { LayoutMode } from "@/components/layout/layout-mode-config";
import Link from "next/link";
import {
  ChevronsUpDownIcon,
  KeyRound,
  LogOutIcon,
  PanelLeftIcon,
  PanelTopIcon,
  UserRoundIcon,
} from "lucide-react";

export type NavUserData = {
  name: string;
  email: string;
  /** Label role akses user di aplikasi, mis. "Superadmin". */
  role: string;
};

function userInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function NavUser({
  user,
  placement = "header",
}: {
  user: NavUserData;
  /** `sidebar`: tombol penuh di footer sidebar (menciut jadi avatar saat sidebar diciutkan). */
  placement?: "header" | "rail" | "sidebar";
}) {
  const inRail = placement === "rail";
  const inSidebar = placement === "sidebar";
  const initials = userInitials(user.name);
  const layoutMode = useLayoutMode();

  const menu = (
    <DropdownMenu>
      {inSidebar ? (
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size="lg"
              // Resting: half of the active-menu surface (white 20%, see globals.css); hover and open: the same as the active menu.
              className="bg-sidebar-foreground/10 text-sidebar-accent-foreground hover:bg-sidebar-foreground/20 aria-expanded:bg-sidebar-foreground/20 group-data-[collapsible=icon]:justify-center"
              tooltip={user.name}
              aria-label={`Account menu for ${user.name}`}
            />
          }
        >
          <Avatar className="transition-[width,height] group-data-[collapsible=icon]:size-6">
            <AvatarFallback className="group-data-[collapsible=icon]:text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-xs text-sidebar-foreground/80">
              {user.role}
            </span>
          </span>
          <ChevronsUpDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className={
                inRail
                  ? "size-9 p-0 hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent"
                  : "h-9 gap-2 px-1.5"
              }
              aria-label={`Account menu for ${user.name}`}
            />
          }
        >
          <Avatar size="sm">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {!inRail && (
            <span className="hidden max-w-28 truncate sm:block">{user.name}</span>
          )}
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        className="w-fit min-w-56"
        side={inRail || inSidebar ? "right" : "bottom"}
        align="end"
        sideOffset={inSidebar ? 12 : 4}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/my-profile" />}>
            <UserRoundIcon />
            My Profile
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/change-password" />}>
            <KeyRound />
            Change Password
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {/* Mode app shell: navigasi di sidebar, atau di menubar bawah bar atas. */}
        <DropdownMenuGroup>
          <Tabs
            value={layoutMode}
            onValueChange={(value) => setLayoutMode(value as LayoutMode)}
            className="px-1 pb-1"
          >
            <TabsList className="w-full">
              <TabsTrigger value="sidebar">
                <PanelLeftIcon />
                Sidebar
              </TabsTrigger>
              <TabsTrigger value="header">
                <PanelTopIcon />
                Header
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {/* Belum ada session auth: Log out cukup kembali ke halaman login. */}
        <DropdownMenuItem
          variant="destructive"
          className="hover:bg-destructive/10 dark:hover:bg-destructive/20"
          render={<Link href="/login" replace />}
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return inSidebar ? (
    // p-2 (+ padding footer = 16px): jarak atas, bawah, kiri, kanan sama; kiri/kanan juga
    // sama dengan menu navigasi (nav-main). Diciutkan: tanpa inset tambahan.
    <SidebarMenu className="p-2 group-data-[collapsible=icon]:p-0">
      <SidebarMenuItem>{menu}</SidebarMenuItem>
    </SidebarMenu>
  ) : (
    menu
  );
}
