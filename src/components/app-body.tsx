import type { ReactNode } from "react";

// Fluid: lebar penuh, tanpa max-width. Desktop: semua celah 16px (gap-4, sama dengan jarak antar card):
// kiri 0 (celah ke sidebar sudah 16px dari p-4 sidebar), kanan/bawah 16px, atas 16px dari header.
// Card terakhir yang `flex-1` berujung sejajar dengan tepi bawah sidebar. Mobile: px-2.
// Mode layout header (tanpa sidebar): kiri juga 16px.
export function AppBody({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="app-body"
      className="@container/main flex w-full min-w-0 flex-1 flex-col gap-4 px-2 pt-4 pb-4 md:pr-4 md:pl-0 md:in-data-[layout=header]:pl-4"
    >
      {children}
    </div>
  );
}
