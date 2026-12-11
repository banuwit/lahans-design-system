"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";

import { MAX_WINDOWS, WINDOW_STORAGE_KEY } from "@/components/window/window-config";
import {
  defaultRect,
  type Rect,
  type Size,
  type Snap,
} from "@/components/window/window-geometry";
import { useIsMobile } from "@/hooks/use-mobile";

const rectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number().positive(),
  h: z.number().positive(),
});

const windowSchema = z.object({
  id: z.string(),
  /** URL menu yang membuka window ini: satu menu, satu window. */
  menuUrl: z.string(),
  /** Halaman yang sedang tampil di dalam window (berubah saat bernavigasi di dalamnya). */
  url: z.string().startsWith("/"),
  title: z.string(),
  /** Posisi dan ukuran saat mengambang; tetap disimpan selagi window ditempel. */
  rect: rectSchema,
  snap: z.enum(["left", "right", "max"]).nullable(),
  /** Urutan tumpuk: makin besar makin depan. */
  z: z.number(),
  /** Disembunyikan ke taskbar; halaman di dalamnya tetap hidup. */
  minimized: z.boolean().default(false),
});

const storedSchema = z.object({
  enabled: z.boolean(),
  windows: z.array(windowSchema).max(MAX_WINDOWS),
});

export type AppWindowState = z.infer<typeof windowSchema>;

type WindowState = z.infer<typeof storedSchema> & {
  /** Klik menu ditolak karena batas window tercapai (tidak disimpan). */
  limitReached: boolean;
};

const EMPTY: WindowState = { enabled: false, windows: [], limitReached: false };

let state: WindowState | undefined;
/** Ukuran area kerja terakhir (diisi WindowLayer), untuk menaruh window baru. */
let workspace: Size | undefined;
const listeners = new Set<() => void>();

function read(): WindowState {
  try {
    const stored = storedSchema.safeParse(
      JSON.parse(localStorage.getItem(WINDOW_STORAGE_KEY) ?? "null"),
    );
    if (stored.success) return { ...stored.data, limitReached: false };
  } catch {
    // Storage diblokir atau isinya rusak: mulai dari kosong.
  }
  return EMPTY;
}

function current() {
  return (state ??= read());
}

function commit(next: WindowState) {
  state = next;
  try {
    localStorage.setItem(
      WINDOW_STORAGE_KEY,
      JSON.stringify({ enabled: next.enabled, windows: next.windows }),
    );
  } catch {
    // Storage diblokir: susunan window berlaku sampai halaman dimuat ulang.
  }
  for (const notify of listeners) notify();
}

// Tab browser lain mengubah susunan window: ikuti, supaya semua tab menampilkan
// susunan yang sama dan tidak saling menimpa.
function onStorage(event: StorageEvent) {
  if (event.key !== WINDOW_STORAGE_KEY && event.key !== null) return;
  state = read();
  for (const notify of listeners) notify();
}

function subscribe(notify: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Mode dan daftar window. Saat prerender dan hydration: mati dan kosong. */
export function useWindowState() {
  return useSyncExternalStore(subscribe, current, () => EMPTY);
}

const noSubscription = () => () => {};

/** True di halaman yang dimuat di dalam window (lihat embedScript). */
export function useEmbedded() {
  return useSyncExternalStore(
    noSubscription,
    () => document.documentElement.dataset.embed === "window",
    () => false,
  );
}

/** True bila klik menu harus membuka window: mode aktif, desktop, bukan di dalam window. */
export function useWindowModeActive() {
  const { enabled } = useWindowState();
  const mobile = useIsMobile();
  const embedded = useEmbedded();
  return enabled && !mobile && !embedded;
}

/** Window yang baru dibuka/ditampilkan lewat menu atau taskbar: fokus pindah ke sana. */
let focusRequest: string | undefined;

/** True sekali untuk window yang harus menerima fokus keyboard (lihat AppWindow). */
export function takeFocusRequest(id: string) {
  if (focusRequest !== id) return false;
  focusRequest = undefined;
  return true;
}

const topZ = (windows: AppWindowState[]) =>
  windows.reduce((max, item) => Math.max(max, item.z), 0);

function patch(id: string, change: Partial<AppWindowState>) {
  const now = current();
  commit({
    ...now,
    windows: now.windows.map((item) =>
      item.id === id ? { ...item, ...change } : item,
    ),
  });
}

export function setWindowMode(enabled: boolean) {
  commit({ ...current(), enabled, limitReached: false });
}

export function setWorkspaceSize(size: Size) {
  workspace = size;
}

/** Buka halaman menu di window baru, atau bawa window menu itu ke depan bila sudah ada. */
export function openWindow({ url, title }: { url: string; title: string }) {
  const now = current();
  const existing = now.windows.find((item) => item.menuUrl === url);
  if (existing) return raise(existing.id);
  if (now.windows.length >= MAX_WINDOWS) {
    return commit({ ...now, limitReached: true });
  }
  const area = workspace ?? {
    w: Math.max(window.innerWidth - 320, 480),
    h: Math.max(window.innerHeight - 120, 320),
  };
  const id = `w-${crypto.randomUUID()}`;
  focusRequest = id;
  commit({
    ...now,
    limitReached: false,
    windows: [
      ...now.windows,
      {
        id,
        menuUrl: url,
        url,
        title,
        rect: defaultRect(now.windows.length, area),
        snap: null,
        z: topZ(now.windows) + 1,
        minimized: false,
      },
    ],
  });
}

export function closeWindow(id: string) {
  const now = current();
  commit({
    ...now,
    limitReached: false,
    windows: now.windows.filter((item) => item.id !== id),
  });
}

export function focusWindow(id: string) {
  const { windows } = current();
  const target = windows.find((item) => item.id === id);
  const top = topZ(windows);
  if (!target || target.z === top) return;
  patch(id, { z: top + 1 });
}

/** Tampilkan (bila di-minimize) dan bawa ke depan. */
function raise(id: string) {
  focusRequest = id;
  patch(id, { minimized: false, z: topZ(current().windows) + 1 });
}

export function minimizeWindow(id: string) {
  patch(id, { minimized: true });
}

/**
 * Klik tombol window di taskbar: window paling depan di-minimize; selain itu
 * (di belakang atau sedang di-minimize) ditampilkan dan dibawa ke depan.
 */
export function activateWindow(id: string) {
  const { windows } = current();
  const target = windows.find((item) => item.id === id);
  if (!target) return;
  const front = topZ(windows.filter((item) => !item.minimized));
  if (!target.minimized && target.z === front) minimizeWindow(id);
  else raise(id);
}

/** Tombol taskbar "minimize semua" / "tampilkan semua". */
export function setAllMinimized(minimized: boolean) {
  const now = current();
  commit({
    ...now,
    windows: now.windows.map((item) => ({ ...item, minimized })),
  });
}

export function placeWindow(id: string, change: { rect?: Rect; snap?: Snap | null }) {
  patch(id, change);
}

/** Halaman di dalam window berpindah atau judulnya berubah (dari WindowBridge). */
export function setWindowLocation(id: string, url: string, pageTitle: string) {
  const target = current().windows.find((item) => item.id === id);
  if (!target || !url.startsWith("/")) return;
  const title = pageTitle || target.title;
  if (target.url === url && target.title === title) return;
  patch(id, { url, title });
}

export function clearWindowLimit() {
  const now = current();
  if (now.limitReached) commit({ ...now, limitReached: false });
}
