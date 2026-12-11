"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { orgPositionSchema } from "../schemas/org-position.schema";
import type { OrgPosition } from "../types/organizational-structure";
import { withIds } from "../utils/org-tree";

// Frontend-only preview: edits are kept in this browser's localStorage, one
// entry per company. When the HRIS API is available, replace the body of this
// hook (read + save) without touching the components.
const storagePrefix = "lahans-org-structure-v1:";
const changedEvent = "org-structure-changed";

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(storagePrefix)) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * The editable structure of one company: the seed (`initialRoot`) until the
 * first edit, then whatever was saved in this browser.
 */
export function useOrgStructure(slug: string, initialRoot: OrgPosition) {
  const key = storagePrefix + slug;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => undefined,
  );
  const [saveError, setSaveError] = useState("");
  const { root, readError } = useMemo(() => {
    const seed = withIds(initialRoot);
    if (!raw) return { root: seed, readError: "" };
    try {
      return { root: orgPositionSchema.parse(JSON.parse(raw)), readError: "" };
    } catch {
      return {
        root: seed,
        readError:
          "The saved structure in this browser can’t be read, so the default is shown. Saving a change replaces it.",
      };
    }
  }, [raw, initialRoot]);

  function write(value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      setSaveError("");
      window.dispatchEvent(new Event(changedEvent));
      return true;
    } catch {
      setSaveError(
        "The change couldn’t be saved in this browser. Check that storage isn’t full or blocked.",
      );
      return false;
    }
  }

  return {
    root,
    /** False during prerender and hydration, before storage is read. */
    ready: raw !== undefined,
    /** True once the structure differs from the seed data. */
    modified: Boolean(raw),
    error: saveError || readError,
    save: (next: OrgPosition) => write(JSON.stringify(next)),
    reset: () => write(null),
  };
}
