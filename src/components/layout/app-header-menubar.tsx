"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDownIcon, SearchIcon } from "lucide-react";

import {
  type NavigationItem,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import { isNavigationItemActive } from "@/components/layout/navigation-active";
import { NavigationLink } from "@/components/layout/navigation-link";
import { Kbd } from "@/components/ui/kbd";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";

// Halaman aktif di dalam dropdown: permukaan secondary (warna aplikasi yang lembut).
const activeItem =
  "data-[active=true]:bg-secondary data-[active=true]:font-medium data-[active=true]:text-secondary-foreground";

function NavigationMenuItem({
  item,
  pathname,
}: {
  item: NavigationItem;
  pathname: string;
}) {
  const active = isNavigationItemActive(item, pathname);

  if (item.items?.length) {
    return (
      <MenubarSub>
        <MenubarSubTrigger data-active={active} className={activeItem}>
          {item.icon}
          {item.title}
        </MenubarSubTrigger>
        <MenubarSubContent className="min-w-48">
          {item.items.map((child) => (
            <NavigationMenuItem
              key={child.title}
              item={child}
              pathname={pathname}
            />
          ))}
        </MenubarSubContent>
      </MenubarSub>
    );
  }

  if (!item.url.startsWith("/")) return null;

  return (
    <MenubarItem
      data-active={active}
      className={activeItem}
      render={
        <NavigationLink
          href={item.url}
          menuTitle={item.title}
          aria-current={active ? "page" : undefined}
        />
      }
    >
      {item.icon}
      {item.title}
    </MenubarItem>
  );
}

/**
 * Navigasi utama mode layout header: satu menu per section (pengganti sidebar),
 * di permukaan header. Kanan: pencarian halaman (⌘K). Hanya desktop;
 * di mobile navigasi tetap lewat MobileNavigationMenu.
 */
export function AppHeaderMenubar() {
  const navigation = useAppNavigation();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((current) => !current);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <nav
      data-slot="app-header-menubar"
      aria-label="Main navigation"
      // pl-1.5 + px-2.5 trigger = 16px: teks menu pertama sejajar dengan konten halaman.
      className="flex h-10 items-center gap-2 pr-4 pl-1.5 max-md:hidden"
    >
      <Menubar className="h-auto min-w-0 flex-1 gap-0.5 overflow-x-auto rounded-none border-0 p-0">
        {navigation.map((section) => (
          <MenubarMenu key={section.title}>
            <MenubarTrigger
              data-active={section.items.some((item) =>
                isNavigationItemActive(item, pathname),
              )}
              className="h-8 shrink-0 gap-1.5 rounded-lg px-2.5 ring-ring/50 focus-visible:ring-2 data-[active=true]:bg-secondary data-[active=true]:text-secondary-foreground [&_svg]:size-4"
            >
              {section.icon}
              {section.title}
              <ChevronDownIcon aria-hidden className="size-3.5! opacity-70" />
            </MenubarTrigger>
            <MenubarContent className="min-w-52">
              {section.items.map((item) => (
                <NavigationMenuItem
                  key={item.title}
                  item={item}
                  pathname={pathname}
                />
              ))}
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
      <button
        type="button"
        aria-label="Search menu"
        title="Search menu (⌘K)"
        className="flex h-8 shrink-0 items-center gap-2 rounded-lg border border-input px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
        onClick={() => setSearchOpen(true)}
      >
        <SearchIcon aria-hidden />
        <span className="max-lg:hidden">Search menu...</span>
        <Kbd className="pointer-events-none px-1.5 text-[10px] max-lg:hidden">
          <span className="text-xs">⌘</span>K
        </Kbd>
      </button>
      <MenuSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </nav>
  );
}
