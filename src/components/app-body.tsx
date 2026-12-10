import type { ReactNode } from "react";

// Jarak kiri/kanan sama dengan header floating (px-2) agar tepinya sejajar;
// celah ke sidebar dan header masing-masing 16px.
export function AppBody({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="app-body"
      className="@container/main mx-auto flex w-full min-w-0 flex-1 flex-col gap-4 px-2 py-4"
    >
      {children}
    </div>
  );
}
