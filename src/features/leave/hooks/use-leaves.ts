"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import { branchLabels } from "@/features/employee/utils/employee-options";
import { initialLeaves } from "@/mocks/leave.mock";
import { leaveSchema } from "../schemas/leave.schema";
import type { LeaveChange, LeaveRequest, LeaveRow } from "../types/leave";
import { applyLeaveChange } from "../utils/leave-change";
import { workingDays } from "../utils/leave-dates";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-leaves-v1";
const changedEvent = "leaves-changed";
const listSchema = z.array(leaveSchema);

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

function read(raw: string | null): LeaveRequest[] {
  return raw === null ? initialLeaves : listSchema.parse(JSON.parse(raw));
}

/** Pengajuan cuti + data pegawai yang sudah digabung untuk tampilan. */
export function useLeaves() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const { data: employees, ready: employeesReady } = useEmployees();
  const [saveError, setSaveError] = useState("");

  const { leaves, readError } = useMemo(() => {
    try {
      return {
        leaves: raw === undefined ? initialLeaves : read(raw),
        readError: "",
      };
    } catch {
      return {
        leaves: initialLeaves,
        readError:
          "Leave data in this browser can’t be read. Stored data was not overwritten.",
      };
    }
  }, [raw]);

  const rows = useMemo<LeaveRow[]>(() => {
    const byId = new Map(employees.map((employee) => [employee.id, employee]));
    return leaves
      .map((leave) => {
        const employee = byId.get(leave.employeeId);
        return {
          ...leave,
          employee: {
            name: employee?.name ?? "Unknown employee",
            code: employee?.employeeId ?? "–",
            position: employee?.position ?? "",
            branch: employee?.branch ? branchLabels[employee.branch] : "",
          },
          days: workingDays(leave.startDate, leave.endDate),
        };
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }, [leaves, employees]);

  const ready = raw !== undefined && employeesReady && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: LeaveChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = applyLeaveChange(
        current,
        change.type === "save"
          ? { ...change, record: leaveSchema.parse(change.record) }
          : change,
        new Date().toISOString(),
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
