"use client";


import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLayoutMode, useLayoutMode } from "@/components/layout/layout-mode";
import type { LayoutMode } from "@/components/layout/layout-mode-config";
import Link from "next/link";
import {
  KeyRound,
  LogOutIcon,
  PanelLeftIcon,
  PanelTopIcon,
  UserRoundIcon,
} from "lucide-react";

export type NavUserData = {
  name: string;
  email: string;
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
  placement?: "header" | "rail";
}) {
  const inRail = placement === "rail";
  const initials = userInitials(user.name);
  const layoutMode = useLayoutMode();

  return (
    <DropdownMenu>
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
      <DropdownMenuContent
        className="w-fit"
        side={inRail ? "right" : "bottom"}
        align="end"
        sideOffset={4}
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
          <DropdownMenuLabel>Layout</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={layoutMode}
            onValueChange={(value) => setLayoutMode(value as LayoutMode)}
          >
            <DropdownMenuRadioItem value="sidebar">
              <PanelLeftIcon />
              Sidebar
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="header">
              <PanelTopIcon />
              Header
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="hover:bg-destructive/10 dark:hover:bg-destructive/20"
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
