import type * as React from "react";

import type { BadgeTone } from "@/components/status-badge";

/** How many options a filter lets the user pick at once. */
export type FilterSelectionVariant = "single" | "multi";

/** One selectable entry in a filter list. */
export interface FilterOption {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}

/** A badge rendered at the trailing edge of an option. */
export interface SelectOptionBadge {
  label: string;
  variant?:
    "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";
}

export interface SelectOptionAvatar {
  src?: string;
  /** Initials shown while the image loads or when `src` is omitted. */
  fallback: string;
  /** Colors the initials background like `PersonAvatar` does. */
  gender?: "male" | "female";
}

/**
 * A richer option than {@link FilterOption}. Every adornment is optional — one
 * option type covers icon, emoji/flag, status dot, avatar, badge, and subtitle
 * presentations instead of a separate component per style.
 */
export interface SelectOption extends FilterOption {
  /** Secondary line rendered under the label. */
  description?: string;
  /** Classes for the chip of a picked option in a multiple `ComboboxFilter` (e.g. a colored tag). */
  chipClassName?: string;
  /** Tailwind background class for a status dot, e.g. `bg-emerald-500`. */
  color?: string;
  /** Emoji or flag rendered before the label. */
  emoji?: string;
  avatar?: SelectOptionAvatar;
  badge?: SelectOptionBadge;
  /** `SelectFilter` renders the label as a `StatusBadge` of this tone. */
  tone?: BadgeTone;
  /** Options sharing a group render together under this heading. */
  group?: string;
  disabled?: boolean;
  /** Extra terms the search box matches against. */
  keywords?: string[];
}

/**
 * Options that live on a server instead of in the browser. Pass it to a searchable
 * combobox together with the options loaded so far: the search box then asks the
 * server (the list is not filtered locally) and scrolling to the end loads more.
 * `useRemoteOptions` produces everything in here.
 */
export interface ComboboxRemote {
  /** Fires with the search text as it changes, and with `""` when the popup closes. */
  onSearchChange: (query: string) => void;
  /** Fires when the list is scrolled near its end and `hasMore`. */
  onLoadMore: () => void;
  /** More options exist on the server. */
  hasMore: boolean;
  /** A page is being fetched. */
  loading: boolean;
  /** Message to show when the last fetch failed. */
  error?: string | null;
}
