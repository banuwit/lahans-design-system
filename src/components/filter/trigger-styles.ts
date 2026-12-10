/**
 * Shared look of the filter buttons in a toolbar (SelectFilter, ComboboxFilter popup,
 * FacetedFilter, DateRangeFilter), so they read as one family: the filter name in muted text
 * while empty, a primary tint once a value is picked, and the same count bubble for
 * multi-pick filters. Written as whole class names so Tailwind keeps them.
 */
export const FILTER_TRIGGER_EMPTY = "text-muted-foreground";

/** Picked state: the app's soft `secondary` tint with a primary border. */
export const FILTER_TRIGGER_ACTIVE =
  "border-primary/50 bg-secondary text-secondary-foreground dark:bg-secondary";

/** The × that clears an active filter: muted at rest, destructive on hover. */
export const FILTER_CLEAR_ICON =
  "text-muted-foreground transition-none hover:bg-destructive/10 hover:text-destructive active:translate-y-0";

/** Trigger of a single-pick filter wrapped in `FilterClearable`: hides its chevron, makes room for the × icon. */
export const FILTER_TRIGGER_CLEARABLE = "pr-8 [&>svg]:hidden";

export const FILTER_COUNT_BADGE =
  "flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground tabular-nums";
