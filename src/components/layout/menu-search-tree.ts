import type {
  NavigationItem,
  NavigationSection,
} from "@/components/layout/app-navigation";

export function filterMenuTree(
  items: NavigationItem[],
  search: string,
  ancestorMatches = false,
): NavigationItem[] {
  const query = search.trim().toLowerCase();

  return items.flatMap((item) => {
    const matches = ancestorMatches || item.title.toLowerCase().includes(query);

    if (item.items?.length) {
      const children = filterMenuTree(item.items, query, matches);
      return children.length ? [{ ...item, items: children }] : [];
    }

    return item.url.startsWith("/") && matches ? [item] : [];
  });
}

/** Section yang judulnya cocok menampilkan seluruh menunya; selain itu hanya menu yang cocok. */
export function filterNavigation(
  navigation: NavigationSection[],
  search: string,
): NavigationSection[] {
  const query = search.trim().toLowerCase();
  return navigation
    .map((section) => ({
      ...section,
      items: filterMenuTree(
        section.items,
        query,
        section.title.toLowerCase().includes(query),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
