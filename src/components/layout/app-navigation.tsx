"use client";

import type { ReactNode } from "react";
import {
  Building2Icon,
  BriefcaseBusinessIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CalendarOffIcon,
  ChartColumnIcon,
  ChartLineIcon,
  ChartPieIcon,
  ClockIcon,
  ContactRoundIcon,
  GraduationCapIcon,
  HandshakeIcon,
  HistoryIcon,
  HouseIcon,
  IdCardIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  NetworkIcon,
  PackageIcon,
  PresentationIcon,
  ReceiptTextIcon,
  TargetIcon,
  UsersRoundIcon,
  WalletIcon,
  WorkflowIcon,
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
 * Menu sidebar per section. Setiap section punya route group sendiri di
 * `src/app/(backoffice)/(<section>)`. Urutan menu alfabetis per section; di
 * Human Resource, Employee sebelum Attendance; di Dashboard, Main selalu pertama (lihat .agents/rules/structure-folder.md).
 *
 * Menu boleh didaftarkan sebelum halamannya dibuat: URL tanpa page.tsx ditangkap
 * `(backoffice)/[...slug]` dan menampilkan halaman 404 di dalam shell.
 */
const mainNavigation: NavigationSection[] = [
  {
    title: "Dashboard",
    icon: <LayoutDashboardIcon />,
    items: [
      { title: "Main", url: "/dashboard/main", icon: <HouseIcon /> },
      { title: "HRIS", url: "/dashboard/hris", icon: <ContactRoundIcon /> },
      { title: "Sales", url: "/dashboard/sales", icon: <ChartLineIcon /> },
    ],
  },
  {
    title: "Human Resource",
    icon: <UsersRoundIcon />,
    items: [
      { title: "Employee", url: "/employee", icon: <UsersRoundIcon /> },
      { title: "Attendance", url: "/attendance", icon: <ClockIcon /> },
      { title: "Leave", url: "/leave", icon: <CalendarOffIcon /> },
      { title: "Payroll", url: "/payroll", icon: <WalletIcon /> },
      { title: "Announcements", url: "/announcements", icon: <MegaphoneIcon /> },
    ],
  },
  {
    title: "Human Capital",
    icon: <BriefcaseBusinessIcon />,
    items: [
      { title: "E-Learning", url: "/e-learning", icon: <GraduationCapIcon /> },
      {
        title: "Organizational Structure",
        url: "/organizational-structure",
        icon: <NetworkIcon />,
      },
      {
        title: "Overview Company",
        url: "#",
        icon: <Building2Icon />,
        items: [
          {
            title: "Company History",
            url: "/overview-company/company-history",
            icon: <HistoryIcon />,
          },
          {
            title: "Company Profile",
            url: "/overview-company/company-profile",
            icon: <IdCardIcon />,
          },
          {
            title: "Vision & Mission",
            url: "/overview-company/vision-mission",
            icon: <TargetIcon />,
          },
        ],
      },
    ],
  },
  {
    title: "Operational",
    icon: <WorkflowIcon />,
    items: [
      { title: "Customer", url: "/customer", icon: <HandshakeIcon /> },
      { title: "Item", url: "/item", icon: <PackageIcon /> },
      { title: "Sales", url: "/sales", icon: <ReceiptTextIcon /> },
      {
        title: "Strategic Management",
        url: "/strategic-management",
        icon: <PresentationIcon />,
      },
    ],
  },
  {
    title: "Report",
    icon: <ChartColumnIcon />,
    items: [
      {
        title: "Attendance History",
        url: "/attendance-history",
        icon: <CalendarClockIcon />,
      },
      { title: "Calendar", url: "/calendar", icon: <CalendarDaysIcon /> },
      { title: "Summary Sales", url: "/summary-sales", icon: <ChartPieIcon /> },
    ],
  },
];

export function useAppNavigation(): NavigationSection[] {
  return mainNavigation;
}
