"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRightIcon,
  HouseIcon,
  LayoutGridIcon,
  LogOutIcon,
  SearchIcon,
  UserRoundIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";

import {
  type NavigationItem,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import { isNavigationItemActive } from "@/components/layout/navigation-active";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

const HOME_URL = "/dashboard/main";
const ACCOUNT_URL = "/my-profile";

// Ruang bawah drawer mengikuti safe area (home indicator) di perangkat berponi.
const sheetBody = "overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]";

const tile =
  "flex w-full touch-manipulation flex-col items-center gap-1 rounded-xl p-1.5 text-center text-xs font-medium outline-none transition-transform select-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none";

function TileIcon({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "relative flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground [&>svg]:size-5",
        // secondary = tint primary; menu aktif memakai primary penuh agar terbedakan.
        active && "bg-primary text-primary-foreground",
      )}
    >
      {children}
    </span>
  );
}

/** Satu menu di drawer: link langsung, atau drawer bertingkat bila punya sub menu. */
function MenuEntry({
  item,
  pathname,
  onNavigate,
}: {
  item: NavigationItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = isNavigationItemActive(item, pathname);

  if (!item.items?.length) {
    return (
      <Link
        href={item.url}
        aria-current={active ? "page" : undefined}
        className={cn(tile, active && "text-primary")}
        onClick={onNavigate}
      >
        <TileIcon active={active}>{item.icon}</TileIcon>
        {item.title}
      </Link>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
      <DrawerTrigger className={cn(tile, active && "text-primary")}>
        <TileIcon active={active}>
          {item.icon}
          <span className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border bg-card text-muted-foreground [&>svg]:size-3">
            <ChevronRightIcon />
          </span>
        </TileIcon>
        {item.title}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{item.title}</DrawerTitle>
        </DrawerHeader>
        <div className={sheetBody}>
          <MenuGrid
            items={item.items}
            pathname={pathname}
            onNavigate={() => {
              setOpen(false);
              onNavigate();
            }}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function MenuGrid({
  items,
  pathname,
  onNavigate,
}: {
  items: NavigationItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <ul className="grid grid-cols-4 gap-x-1 gap-y-1.5">
      {items.map((item) => (
        <li key={item.title}>
          <MenuEntry item={item} pathname={pathname} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

const tab =
  "group/tab flex touch-manipulation flex-col items-center justify-center rounded-xl text-[0.6875rem] leading-4 font-semibold text-(--nav-foreground)/75 outline-none transition-transform select-none focus-visible:ring-2 focus-visible:ring-(--nav-foreground) active:scale-95 motion-reduce:transition-none data-active:text-(--nav-foreground)";

function TabContent({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <>
      <span className="flex h-6 w-12 items-center justify-center rounded-full transition-colors group-data-active/tab:bg-(--nav-foreground)/20 [&>svg]:size-4.5">
        {icon}
      </span>
      {label}
    </>
  );
}

/**
 * Navigasi utama di layar mobile (< md): bar mengambang di bawah seperti tab bar,
 * berwarna aplikasi (solid): warna terang di tema terang dengan teks primary-foreground
 * (putih, atau gelap untuk aplikasi kuning), warna gelap di tema gelap dengan teks putih,
 * aplikasi. Dashboard dan Account (My Profile) = link; Search membuka dialog command
 * pencarian halaman; More membuka drawer dari
 * bawah berisi sisa menu sidebar dan Log out; menu yang punya sub menu membuka
 * drawer bertingkat.
 */
export function MobileNavigationMenu() {
  const pathname = usePathname();
  const sections = useAppNavigation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const close = () => setMoreOpen(false);

  const onHome = pathname === "/dashboard" || pathname.startsWith(HOME_URL);
  const onAccount =
    pathname.startsWith(ACCOUNT_URL) || pathname.startsWith("/change-password");
  // Search dan More menyala selama dialog/drawernya terbuka; selain itu tab mengikuti halaman aktif.
  const current = searchOpen
    ? "search"
    : moreOpen
      ? "more"
      : onHome
        ? "home"
        : onAccount
          ? "account"
          : "more";

  return (
    <>
      <nav
        aria-label="Primary"
        data-slot="mobile-navigation-menu"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden print:hidden"
      >
        <div className="pointer-events-auto grid h-13 w-full max-w-sm grid-cols-4 gap-1 rounded-2xl bg-(--app-sidebar-light,#e92229) p-1 text-(--nav-foreground) shadow-lg [--nav-foreground:var(--primary-foreground)] dark:bg-(--app-sidebar-dark,#8e222b) dark:[--nav-foreground:var(--sidebar-foreground)]">
          <Link
            href={HOME_URL}
            aria-current={onHome ? "page" : undefined}
            data-active={current === "home" ? "" : undefined}
            className={tab}
            onClick={close}
          >
            <TabContent icon={<HouseIcon />} label="Dashboard" />
          </Link>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            data-active={current === "search" ? "" : undefined}
            className={tab}
            onClick={() => {
              close();
              setSearchOpen(true);
            }}
          >
            <TabContent icon={<SearchIcon />} label="Search" />
          </button>
          <Link
            href={ACCOUNT_URL}
            aria-current={pathname.startsWith(ACCOUNT_URL) ? "page" : undefined}
            data-active={current === "account" ? "" : undefined}
            className={tab}
            onClick={close}
          >
            <TabContent icon={<UserRoundIcon />} label="Account" />
          </Link>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            data-active={current === "more" ? "" : undefined}
            className={tab}
            onClick={() => setMoreOpen(true)}
          >
            <TabContent icon={<LayoutGridIcon />} label="More" />
          </button>
        </div>
      </nav>

      <MenuSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <Drawer open={moreOpen} onOpenChange={setMoreOpen} showSwipeHandle>
        <DrawerContent>
          <DrawerHeader className="sr-only">
            <DrawerTitle>More</DrawerTitle>
          </DrawerHeader>
          {/* Body di-scroll; footer Log out tetap di bawah drawer. */}
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 pt-1">
            {sections.map((section) => (
              <section key={section.title} aria-label={section.title}>
                <h3 className="mb-1.5 px-1 text-xs font-medium text-muted-foreground">
                  {section.title}
                </h3>
                <MenuGrid
                  // Dashboard Main sudah punya tab sendiri.
                  items={section.items.filter((item) => item.url !== HOME_URL)}
                  pathname={pathname}
                  onNavigate={close}
                />
              </section>
            ))}
          </div>
          <DrawerFooter className="border-t pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button
              variant="destructive"
              size="lg"
              className="h-11"
              nativeButton={false}
              render={<Link href="/login" replace />}
            >
              <LogOutIcon data-icon="inline-start" />
              Log out
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
