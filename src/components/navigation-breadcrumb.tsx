"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";

import {
  type NavigationItem,
  type NavigationSection,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function findNavigationTrail(
  items: NavigationItem[],
  pathname: string,
  ancestors: NavigationItem[] = [],
): NavigationItem[] | undefined {
  for (const item of items) {
    const trail = [...ancestors, item];

    if (item.items?.length) {
      const match = findNavigationTrail(item.items, pathname, trail);
      if (match) return match;
      continue;
    }

    if (pathname === item.url || pathname.startsWith(`${item.url}/`)) {
      return trail;
    }
  }
}

export function NavigationBreadcrumb({
  currentPage,
  className,
}: {
  currentPage: string;
  className?: string;
}) {
  const pathname = usePathname();
  const navigation = useAppNavigation();
  // /dashboard me-re-export /dashboard/main.
  const currentPath = pathname === "/dashboard" ? "/dashboard/main" : pathname;
  let section: NavigationSection | undefined;
  let trail: NavigationItem[] | undefined;
  for (const candidate of navigation) {
    trail = findNavigationTrail(candidate.items, currentPath);
    if (trail) {
      section = candidate;
      break;
    }
  }

  if (!section || !trail?.length) return null;

  const lastItem = trail.at(-1)!;
  const isNavigationPage = currentPath === lastItem.url;
  // Nama section tampil sebagai crumb pertama tanpa link (url "#").
  const parents = [
    { title: section.title, url: "#" },
    ...(isNavigationPage ? trail.slice(0, -1) : trail),
  ];
  const page = isNavigationPage ? lastItem.title : currentPage;

  return (
    <Breadcrumb>
      <BreadcrumbList className={cn("gap-1 text-xs sm:gap-1", className)}>
        {parents.map((item, index) => (
          <Fragment key={`${item.title}:${item.url}`}>
            {/* Mobile: hanya induk terdekat; judul halaman sudah ada di H1. */}
            <BreadcrumbItem
              className={index === parents.length - 1 ? undefined : "hidden md:block"}
            >
              {item.url.startsWith("/") ? (
                <BreadcrumbLink href={item.url}>{item.title}</BreadcrumbLink>
              ) : (
                <span>{item.title}</span>
              )}
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
          </Fragment>
        ))}
        <BreadcrumbItem className="hidden md:block">
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
