"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function CrudInlinePanelHeader({
  title,
  actions,
}: {
  title: string;
  actions: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [title]);
  return (
    <div
      data-slot="crud-inline-panel-header"
      // md: tinggi 52px = baris judul halaman (36px) + celah (16px), jadi garis bawahnya
      // sejajar dengan tepi atas card di sebelah kiri panel.
      // Mode layout header: page heading memuat breadcrumb (+20px), jadi 72px.
      className="flex shrink-0 items-center justify-between gap-3 border-b p-4 md:h-13 md:py-0 md:in-data-[layout=header]:h-18"
    >
      <h2
        ref={heading}
        tabIndex={-1}
        className="min-w-0 rounded font-semibold break-words focus-visible:outline-2 focus-visible:outline-ring"
      >
        {title}
      </h2>
      <div className="flex shrink-0 items-center gap-2 [&_button]:min-h-11 [&_button]:touch-manipulation md:[&_button]:min-h-8">
        {actions}
      </div>
    </div>
  );
}

export function CrudInlinePanel({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      data-slot="crud-inline-panel"
      // From md the panel floats like the header and sidebar: a card surface
      // inset 1rem from the viewport and from the 4rem header shell.
      className="flex h-[calc(100dvh-3rem)] w-full min-w-0 flex-col bg-background md:h-[calc(100dvh-var(--app-shell-height)-var(--window-taskbar-height,0px)-2rem)] md:overflow-hidden md:rounded-xl md:bg-card md:text-card-foreground md:shadow-surface"
    >
      {actions && <CrudInlinePanelHeader title={title} actions={actions} />}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </section>
  );
}
