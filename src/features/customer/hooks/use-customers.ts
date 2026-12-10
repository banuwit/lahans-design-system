"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { initialCustomers } from "@/mocks/customer.mock";
import { customerSchema } from "../schemas/customer.schema";
import type { CustomerChange } from "../types/customer";
import { applyCustomerChange } from "../utils/customer-change";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-customers-v4";
const changedEvent = "customers-changed";
const listSchema = z.array(customerSchema);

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
  return raw === null ? initialCustomers : listSchema.parse(JSON.parse(raw));
}

export function useCustomers() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const [saveError, setSaveError] = useState("");
  const { data, readError } = useMemo(() => {
    try {
      return {
        data: raw === undefined ? initialCustomers : read(raw),
        readError: "",
      };
    } catch {
      return {
        data: initialCustomers,
        readError:
          "Customer data in this browser can’t be read. Stored data was not overwritten.",
      };
    }
  }, [raw]);
  const ready = raw !== undefined && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: CustomerChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = applyCustomerChange(
        current,
        change.type === "save"
          ? { ...change, record: customerSchema.parse(change.record) }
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
