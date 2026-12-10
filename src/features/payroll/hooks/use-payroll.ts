"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import { initialEmployees } from "@/mocks/employee.mock";
import { payrollBatchSchema } from "../schemas/payroll.schema";
import type { PayrollBatch, PayrollChange, PayrollRow } from "../types/payroll";
import { batchNet } from "../utils/payroll-calc";
import { applyPayrollChange, seedPayroll } from "../utils/payroll-change";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-payroll-v1";
const changedEvent = "payroll-changed";
const listSchema = z.array(payrollBatchSchema);
const initialPayroll = seedPayroll(initialEmployees);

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

function read(raw: string | null): PayrollBatch[] {
  return raw === null ? initialPayroll : listSchema.parse(JSON.parse(raw));
}

/** Daftar penggajian (periode terbaru dulu) + total untuk tampilan. */
export function usePayroll() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const { data: employees, ready: employeesReady } = useEmployees();
  const [saveError, setSaveError] = useState("");

  const { items, readError } = useMemo(() => {
    try {
      return { items: raw === undefined ? initialPayroll : read(raw), readError: "" };
    } catch {
      return {
        items: initialPayroll,
        readError:
          "Payroll data in this browser can’t be read. Stored data was not overwritten.",
      };
    }
  }, [raw]);

  const rows = useMemo<PayrollRow[]>(
    () =>
      items
        .map((batch) => ({
          ...batch,
          employees: batch.slips.length,
          totalNet: batchNet(batch),
          adjustedSlips: batch.slips.filter((slip) => slip.adjusted).length,
        }))
        .sort((left, right) => right.id.localeCompare(left.id)),
    [items],
  );

  const ready = raw !== undefined && employeesReady && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: PayrollChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = listSchema.parse(
        applyPayrollChange(current, change, new Date().toISOString()),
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

  return {
    rows,
    employees,
    ready,
    error: readError || saveError,
    clearError: () => setSaveError(""),
    reload,
    commit,
  };
}
