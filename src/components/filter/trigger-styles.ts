/**
 * Shared look of the filter buttons in a toolbar (SelectFilter, ComboboxFilter popup,
 * FacetedFilter, DateRangeFilter), so they read as one family: the filter name in muted text
 * while empty, a primary tint once a value is picked, and the same count bubble for
 * multi-pick filters. Written as whole class names so Tailwind keeps them.
 */
export const FILTER_TRIGGER_EMPTY = "text-muted-foreground";

export const FILTER_TRIGGER_ACTIVE =
  "border-primary/50 bg-primary/5 text-primary-text dark:bg-primary/10";

export const FILTER_COUNT_BADGE =
  "flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground tabular-nums";
