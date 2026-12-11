"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  type NavigationItem,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import { filterNavigation } from "@/components/layout/menu-search-tree";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { openWindow, useWindowModeActive } from "@/components/window/window-store";

function MenuTree({
  items,
  onSelect,
}: {
  items: NavigationItem[];
  onSelect: (item: NavigationItem) => void;
}) {
  return items.map((item) =>
    item.items?.length ? (
      <div key={item.title}>
        <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-foreground [&_svg]:size-4">
          {item.icon}
          <span>{item.title}</span>
        </div>
        <div className="ml-3 border-l border-border pl-2">
          <MenuTree items={item.items} onSelect={onSelect} />
        </div>
      </div>
    ) : (
      <CommandItem
        key={item.url}
        value={item.url}
        onSelect={() => onSelect(item)}
      >
        {item.icon}
        <span>{item.title}</span>
      </CommandItem>
    ),
  );
}

/**
 * Selama dialog terbuka, tulis area yang benar-benar terlihat (visual viewport) ke
 * CSS var di <html>. Keyboard layar sentuh mengecilkan visual viewport tetapi tidak
 * layout viewport (iOS Safari), jadi `vh`/`dvh` dan `position: fixed` tidak tahu
 * ada keyboard; var ini yang dipakai untuk menaruh dialog di atasnya.
 */
function useVisualViewportVars(active: boolean) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const root = document.documentElement.style;
    const update = () => {
      root.setProperty("--visual-viewport-height", `${viewport.height}px`);
      root.setProperty("--visual-viewport-top", `${viewport.offsetTop}px`);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      root.removeProperty("--visual-viewport-height");
      root.removeProperty("--visual-viewport-top");
    };
  }, [active]);
}

/**
 * Dialog command untuk mencari dan membuka halaman. Dipakai MenuSearch (sidebar,
 * ⌘K) dan MobileNavigationMenu (tab Search); pemicunya dipegang pemanggil.
 */
export function MenuSearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigation = useAppNavigation();
  const router = useRouter();
  const windowMode = useWindowModeActive();
  const [search, setSearch] = useState("");
  const menuGroups = filterNavigation(navigation, search);
  useVisualViewportVars(open);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      // Mobile: dialog di tengah area yang terlihat, bukan di tengah layar penuh. Saat
      // keyboard muncul area itu mengecil, jadi dialog bergeser naik dan daftar memendek
      // sehingga tidak tertutup keyboard.
      className="max-sm:top-[calc(var(--visual-viewport-top,0px)+var(--visual-viewport-height,100dvh)/2)] max-sm:-translate-y-1/2 max-sm:transition-[top] max-sm:duration-200 motion-reduce:transition-none max-sm:**:data-[slot=command-list]:max-h-[min(24rem,calc(var(--visual-viewport-height,100dvh)-5rem))]"
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search menu..."
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          <CommandEmpty>No menus found.</CommandEmpty>
          {menuGroups.map((group) => (
            <CommandGroup key={group.title} heading={group.title}>
              <MenuTree
                items={group.items}
                onSelect={(item) => {
                  onOpenChange(false);
                  // Mode floating window: buka di window, sama seperti klik menu.
                  if (windowMode) openWindow({ url: item.url, title: item.title });
                  else router.push(item.url);
                }}
              />
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
