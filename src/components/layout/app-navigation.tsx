"use client";

import type { ReactNode } from "react";
import {
  HouseIcon,
  PanelsTopLeftIcon,
  ReceiptTextIcon,
  UsersRoundIcon,
} from "lucide-react";

export type NavigationItem = {
  title: string;
  url: string;
  icon?: ReactNode;
  items?: NavigationItem[];
};

export type NavigationSection = {
  title: string;
  icon?: ReactNode;
  items: NavigationItem[];
};

/**
 * Menu sidebar per section. Tambahkan menu saat route dibuat: urut alfabetis
 * per section, Dashboard selalu pertama (lihat .agents/rules/structure-folder.md).
 */
const mainNavigation: NavigationSection[] = [
  {
    title: "Page",
    icon: <PanelsTopLeftIcon />,
    items: [
      {
        title: "Dashboard",
        url: "#",
        icon: <HouseIcon />,
        items: [{ title: "Main", url: "/dashboard/main", icon: <HouseIcon /> }],
      },
      { title: "Employee", url: "/employee", icon: <UsersRoundIcon /> },
      {
        title: "Sales Invoice",
        url: "/sales-invoice",
        icon: <ReceiptTextIcon />,
      },
    ],
  },
];

export function useAppNavigation(): NavigationSection[] {
  return mainNavigation;
}
