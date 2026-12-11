"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import {
  APP_STORAGE_KEY,
  appThemeVariables,
  findApp,
} from "@/components/layout/app-switcher-config";
import {
  SHELL_SHORTCUT_KEYS,
  WINDOW_MESSAGE,
  type WindowMessage,
} from "@/components/window/window-config";
import { useEmbedded } from "@/components/window/window-store";

function post(message: WindowMessage) {
  window.parent.postMessage(message, window.location.origin);
}

function postLocation() {
  post({
    type: WINDOW_MESSAGE,
    kind: "location",
    url: window.location.pathname + window.location.search,
    // "Employee | Workspace" → "Employee".
    title: document.title.split(" | ")[0].trim(),
  });
}

/**
 * Sisi halaman di dalam floating window (tidak melakukan apa pun di halaman biasa).
 * Mengabari induk tentang halaman dan judul yang sedang tampil dan saat window diklik
 * (klik di dalam iframe tidak sampai ke induk), serta meneruskan shortcut shell. Tema
 * gelap dan warna aplikasi diikuti dari localStorage, karena shell yang biasanya
 * menerapkannya tidak dirender di sini.
 */
export function WindowBridge() {
  const embedded = useEmbedded();
  const pathname = usePathname();

  useEffect(() => {
    if (embedded) postLocation();
  }, [embedded, pathname]);

  useEffect(() => {
    if (!embedded) return;
    // Judul dokumen menyusul setelah navigasi: kabari lagi saat <title> berubah.
    const title = new MutationObserver(postLocation);
    title.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    const onPointerDown = () => post({ type: WINDOW_MESSAGE, kind: "focus" });
    // Shortcut shell (pencarian ⌘K, sidebar ⌘B) ditangani halaman induk; ketikan di
    // dalam iframe tidak sampai ke sana.
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!(event.metaKey || event.ctrlKey) || !SHELL_SHORTCUT_KEYS.includes(key)) return;
      event.preventDefault();
      event.stopPropagation();
      post({
        type: WINDOW_MESSAGE,
        kind: "shortcut",
        key,
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
      });
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "lahans-theme") {
        document.documentElement.classList.toggle("dark", event.newValue === "dark");
      }
      if (event.key === APP_STORAGE_KEY) {
        const style = document.documentElement.style;
        for (const [name, value] of Object.entries(
          appThemeVariables(findApp(event.newValue)),
        )) {
          style.setProperty(name, value);
        }
      }
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("storage", onStorage);
    return () => {
      title.disconnect();
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("storage", onStorage);
    };
  }, [embedded]);

  return null;
}
