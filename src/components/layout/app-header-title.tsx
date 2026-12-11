"use client";

import { createContext, type ReactNode, use, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

type Slot = { element: HTMLElement | null; setElement: (element: HTMLElement | null) => void };

const SlotContext = createContext<Slot | null>(null);

/**
 * Breadcrumb halaman tampil di header (sebelah kanan toggle sidebar), tetapi `PageHeading`
 * dirender di dalam halaman. Provider ini menghubungkan keduanya: header menyediakan
 * slot (`AppHeaderTitleSlot`), halaman mengisinya lewat portal (`AppHeaderBreadcrumb`).
 */
export function AppHeaderTitleProvider({ children }: { children: ReactNode }) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  return <SlotContext value={{ element, setElement }}>{children}</SlotContext>;
}

/** Tempat breadcrumb di header. Hanya desktop (md+); di mobile breadcrumb tetap di page heading. */
export function AppHeaderTitleSlot({ className }: { className?: string }) {
  const slot = use(SlotContext);
  return (
    <div
      ref={slot?.setElement}
      data-slot="app-header-title"
      className={cn("hidden min-w-0 md:block", className)}
    />
  );
}

/** Render `children` di slot header; tanpa slot (mis. di luar shell) tidak merender apa pun. */
export function AppHeaderBreadcrumb({ children }: { children: ReactNode }) {
  const element = use(SlotContext)?.element;
  if (!element) return null;
  return createPortal(children, element);
}
