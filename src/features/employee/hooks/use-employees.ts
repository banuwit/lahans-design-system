"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { initialEmployees } from "@/mocks/employee.mock";
import { employeeSchema } from "../schemas/employee.schema";
import type { EmployeeChange } from "../types/employee";
import { applyEmployeeChange } from "../utils/employee-change";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-employees-v1";
const changedEvent = "employees-changed";
const listSchema = z.array(employeeSchema);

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
  return raw === null ? initialEmployees : listSchema.parse(JSON.parse(raw));
}

export function useEmployees() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const [saveError, setSaveError] = useState("");
  const { data, readError } = useMemo(() => {
    try {
      return {
        data: raw === undefined ? initialEmployees : read(raw),
        readError: "",
      };
    } catch {
      return {
        data: initialEmployees,
        readError:
          "Data employee di browser tidak dapat dibaca. Data tersimpan tidak ditimpa.",
      };
    }
  }, [raw]);
  const ready = raw !== undefined && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: EmployeeChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = applyEmployeeChange(
        current,
        change.type === "save"
          ? { ...change, record: employeeSchema.parse(change.record) }
          : change,
      );
      localStorage.setItem(storageKey, JSON.stringify(next));
      reload();
      return true;
    } catch (cause) {
      setSaveError(
        cause instanceof z.ZodError
          ? (cause.issues[0]?.message ?? "Data tidak valid.")
          : cause instanceof Error && !(cause instanceof DOMException)
            ? cause.message
            : "Perubahan belum tersimpan. Penyimpanan browser tidak tersedia.",
      );
      return false;
    }
  }

  return { data, ready, error: readError || saveError, reload, commit };
}
