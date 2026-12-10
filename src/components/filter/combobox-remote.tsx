"use client";

import type { UIEvent } from "react";

import type { ComboboxRemote } from "./types";

/** How close to the end of the list (px) the next page starts loading. */
const LOAD_MORE_DISTANCE = 48;

/** `onScroll` for the list: loads the next page when the end is near (after an error, only the retry link does). */
export function loadMoreOnScroll(remote: ComboboxRemote | undefined) {
  if (!remote) return {};
  return {
    onScroll: (event: UIEvent<HTMLElement>) => {
      const list = event.currentTarget;
      const remaining = list.scrollHeight - list.scrollTop - list.clientHeight;
      if (
        remaining <= LOAD_MORE_DISTANCE &&
        remote.hasMore &&
        !remote.loading &&
        !remote.error
      )
        remote.onLoadMore();
    },
  };
}

/** Footer row of the list: loading, the error with a retry, or nothing. */
export function ComboboxRemoteStatus({ remote }: { remote: ComboboxRemote }) {
  if (remote.loading)
    return (
      <p
        role="status"
        className="px-3 py-2 text-center text-xs text-muted-foreground"
      >
        Loading…
      </p>
    );
  if (remote.error)
    return (
      <p
        role="alert"
        className="px-3 py-2 text-center text-xs text-destructive"
      >
        {remote.error}{" "}
        <button
          type="button"
          className="underline underline-offset-2"
          onClick={remote.onLoadMore}
        >
          Try again
        </button>
      </p>
    );
  return null;
}

/** Only typing and clearing count as a new search; picking an item rewrites the box. */
export const isSearchReason = (reason: string) =>
  reason === "input-change" || reason === "input-clear";
