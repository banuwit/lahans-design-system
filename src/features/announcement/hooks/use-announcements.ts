"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";

import { useEmployees } from "@/features/employee/hooks/use-employees";
import { useToday } from "@/hooks/use-today";
import { initialAnnouncements } from "@/mocks/announcement.mock";
import { announcementSchema } from "../schemas/announcement.schema";
import type {
  Announcement,
  AnnouncementChange,
  AnnouncementRow,
} from "../types/announcement";
import { applyAnnouncementChange } from "../utils/announcement-change";
import { recipientIds } from "../utils/announcement-recipients";
import { announcementStatus } from "../utils/announcement-status";

// Pratinjau frontend-only: data disimpan di localStorage browser ini.
// Saat API tersedia, ganti isi hook ini dengan TanStack Query tanpa mengubah komponen.
const storageKey = "lahans-announcements-v3";
const changedEvent = "announcements-changed";
const listSchema = z.array(announcementSchema);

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

function read(raw: string | null): Announcement[] {
  return raw === null
    ? initialAnnouncements
    : listSchema.parse(JSON.parse(raw));
}

/** Urutan tampilan: disematkan dulu, lalu terbit terbaru. */
function compareRows(left: AnnouncementRow, right: AnnouncementRow) {
  if (left.pinned !== right.pinned) return left.pinned ? -1 : 1;
  return (
    right.publishDate.localeCompare(left.publishDate) ||
    right.createdAt.localeCompare(left.createdAt)
  );
}

/** Pengumuman + status dan jangkauan pembaca untuk tampilan. */
export function useAnnouncements() {
  const today = useToday();
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const { data: employees, ready: employeesReady } = useEmployees();
  const [saveError, setSaveError] = useState("");

  const { items, readError } = useMemo(() => {
    try {
      return {
        items: raw === undefined ? initialAnnouncements : read(raw),
        readError: "",
      };
    } catch {
      return {
        items: initialAnnouncements,
        readError:
          "Announcement data in this browser can’t be read. Stored data was not overwritten.",
      };
    }
  }, [raw]);

  const rows = useMemo<AnnouncementRow[]>(() => {
    return items
      .map((item) => {
        const recipients = recipientIds(item.targets, employees);
        const readBy = new Set(item.readBy);
        const readers = recipients.filter((id) => readBy.has(id));
        return {
          ...item,
          status: announcementStatus(item, today),
          recipients,
          readers,
          readRate: recipients.length ? readers.length / recipients.length : 0,
        };
      })
      .sort(compareRows);
  }, [items, employees, today]);

  const ready = raw !== undefined && employeesReady && !!today && !readError;

  function reload() {
    setSaveError("");
    window.dispatchEvent(new Event(changedEvent));
  }

  function commit(change: AnnouncementChange) {
    if (!ready) return false;
    try {
      const current = read(localStorage.getItem(storageKey));
      const next = applyAnnouncementChange(
        current,
        change.type === "save"
          ? { ...change, record: announcementSchema.parse(change.record) }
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
    today,
    ready,
    error: readError || saveError,
    clearError: () => setSaveError(""),
    reload,
    commit,
  };
}
