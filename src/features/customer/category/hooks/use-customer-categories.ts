"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { initialCustomerCategories } from "@/mocks/customer-category.mock";
import { customerCategorySchema } from "../schemas/category.schema";
import type { CustomerCategoryChange } from "../types/category";
import { applyCustomerCategoryChange } from "../utils/category-change";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-customer-categories-v1";
const changedEvent = "customer-categories-changed";
const listSchema = z.array(customerCategorySchema);

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return "unavailable";
  }
}

function read(raw: string | null) {
  return raw === null ? initialCustomerCategories : listSchema.parse(JSON.parse(raw));
}

export function useCustomerCategories() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const [saveError, setSaveError] = useState("");
  const { data, readError } = useMemo(() => {
    try {
      return {
        data: raw === undefined ? initialCustomerCategories : read(raw),
        readError: "",
      };
    } catch {
      return {
        data: initialCustomerCategories,
        readError:
          "Category data in this browser can’t be read. Stored data was not overwritten.",
      };
    }
  }, [raw]);
  const ready = raw !== undefined && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: CustomerCategoryChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = applyCustomerCategoryChange(
        current,
        change.type === "save"
          ? { ...change, record: customerCategorySchema.parse(change.record) }
          : change,
      );
      localStorage.setItem(storageKey, JSON.stringify(next));
      reload();
      return true;
    } catch (cause) {
      setSaveError(
        cause instanceof z.ZodError
          ? (cause.issues[0]?.message ?? "Invalid data.")
          : cause instanceof Error && !(cause instanceof DOMException)
            ? cause.message
            : "Changes were not saved. Browser storage is unavailable.",
      );
      return false;
    }
  }

  return { data, ready, error: readError || saveError, reload, commit };
}
