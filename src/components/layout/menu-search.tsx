"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";

import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import { Kbd } from "@/components/ui/kbd";
import { useSidebar } from "@/components/ui/sidebar";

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
  const { state, isMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;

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
          aria-label="Search menu"
          title="Search menu (⌘K)"
          className="flex size-8 items-center justify-center self-center rounded-lg bg-sidebar-foreground/10 text-sidebar-foreground/80 outline-none ring-1 ring-sidebar-foreground/15 transition-colors hover:bg-sidebar-foreground/20 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-4"
          onClick={() => setOpen(true)}
        >
          <SearchIcon />
        </button>
      ) : (
        // mx-2: tepi kiri/kanan sejajar dengan item menu (menu px-2); tinggi (h-8), radius,
        // dan posisi ikon juga sama dengan item menu.
        <div className="relative mx-2">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-sidebar-foreground/70"
          />
          <input
            type="text"
            role="searchbox"
            aria-label="Search menu"
            placeholder="Search menu…"
            value={query}
            autoComplete="off"
            className="h-8 w-full rounded-md bg-sidebar-foreground/10 pr-14 pl-8 text-sm text-sidebar-foreground outline-none ring-1 ring-sidebar-foreground/15 transition-colors placeholder:text-sidebar-foreground/70 hover:bg-sidebar-foreground/20 focus-visible:bg-sidebar-foreground/20 focus-visible:ring-2 focus-visible:ring-sidebar-ring"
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
              className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-sidebar-foreground/80 outline-none hover:bg-sidebar-foreground/15 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-3.5"
              onClick={() => onQueryChange("")}
            >
              <XIcon />
            </button>
          ) : (
            <Kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 border-sidebar-foreground/20 bg-transparent px-1.5 text-[10px] text-sidebar-foreground/70">
              <span className="text-xs">⌘</span>K
            </Kbd>
          )}
        </div>
      )}
      <MenuSearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
