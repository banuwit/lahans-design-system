"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";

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
import { Kbd } from "@/components/ui/kbd";
import { useSidebar } from "@/components/ui/sidebar";

function MenuTree({
  items,
  onSelect,
}: {
  items: NavigationItem[];
  onSelect: (url: string) => void;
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
        onSelect={() => onSelect(item.url)}
      >
        {item.icon}
        <span>{item.title}</span>
      </CommandItem>
    ),
  );
}

/**
 * Pencarian menu di sidebar. Sidebar terbuka: input yang memfilter menu di bawahnya
 * (`query` dipegang AppSidebar). ⌘K, atau ikon saat sidebar diciutkan: dialog pencarian.
 */
export function MenuSearch({
  query,
  onQueryChange,
  firstMatchUrl,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  /** URL hasil pertama filter sidebar; dibuka dengan Enter. */
  firstMatchUrl?: string;
}) {
  const navigation = useAppNavigation();
  const { state, isMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const [search, setSearch] = useState("");
  const menuGroups = filterNavigation(navigation, search);

  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {collapsed ? (
        <button
          type="button"
          aria-label="Search page"
          title="Search page (⌘K)"
          className="flex size-8 items-center justify-center self-center rounded-lg bg-white/10 text-sidebar-foreground/80 outline-none ring-1 ring-white/15 transition-colors hover:bg-white/15 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-4"
          onClick={() => setOpen(true)}
        >
          <SearchIcon />
        </button>
      ) : (
        <div className="relative">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sidebar-foreground/70"
          />
          <input
            type="text"
            role="searchbox"
            aria-label="Search page"
            placeholder="Search page..."
            value={query}
            autoComplete="off"
            className="h-9 w-full rounded-lg bg-white/10 pr-14 pl-9 text-sm text-sidebar-foreground outline-none ring-1 ring-white/15 transition-colors placeholder:text-sidebar-foreground/70 hover:bg-white/15 focus-visible:bg-white/15 focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                onQueryChange("");
              } else if (event.key === "Enter" && firstMatchUrl) {
                router.push(firstMatchUrl);
                onQueryChange("");
              }
            }}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-sidebar-foreground/80 outline-none hover:bg-white/15 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-3.5"
              onClick={() => onQueryChange("")}
            >
              <XIcon />
            </button>
          ) : (
            <Kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 border-white/20 bg-transparent px-1.5 text-[10px] text-sidebar-foreground/70">
              <span className="text-xs">⌘</span>K
            </Kbd>
          )}
        </div>
      )}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search pages..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>No menus found.</CommandEmpty>
            {menuGroups.map((group) => (
              <CommandGroup key={group.title} heading={group.title}>
                <MenuTree
                  items={group.items}
                  onSelect={(url) => {
                    setOpen(false);
                    router.push(url);
                  }}
                />
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
