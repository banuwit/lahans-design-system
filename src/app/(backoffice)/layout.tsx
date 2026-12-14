import { Suspense } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppHeaderTitleProvider } from "@/components/layout/app-header-title";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppSidebarHeader } from "@/components/layout/app-sidebar-header";
import { MobileNavigationMenu } from "@/components/layout/mobile-navigation-menu";
import { appThemeScript } from "@/components/layout/app-switcher-config";
import { layoutModeScript } from "@/components/layout/layout-mode-config";
import { NotificationCenter } from "@/features/notification/components/notification-center";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { WindowBridge } from "@/components/window/window-bridge";
import { embedScript } from "@/components/window/window-config";
import { WindowLayer } from "@/components/window/window-layer";

// Placeholder sampai session auth tersedia.
const user = {
  name: "Administrator",
  email: "administrator@lahans.com",
  role: "Superadmin",
};

export default function BackofficeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* Terapkan primary color aplikasi dan mode layout tersimpan sebelum paint
          (lihat AppSwitcher dan layout-mode-config). embedScript terakhir: halaman di
          dalam floating window menimpa mode layout. */}
      <script
        dangerouslySetInnerHTML={{
          __html: appThemeScript() + layoutModeScript() + embedScript(),
        }}
      />
      {/* --mobile-nav-height: tinggi bar navigasi bawah, dipakai konten dan bar aksi sticky. */}
      {/* Skip link: fokus pertama keyboard, melompati navigasi ke konten halaman. */}
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
      >
        Skip to main content
      </a>
      <AppHeaderTitleProvider>
      <SidebarProvider className="max-md:[--mobile-nav-height:calc(3.25rem_+_max(0.5rem,env(safe-area-inset-bottom)))]">
        {/* Sidebar & header membaca usePathname(): wajib di dalam Suspense (cacheComponents). */}
        <Suspense
          fallback={
            <div className="hidden w-(--sidebar-width) shrink-0 md:block md:in-data-[layout=header]:hidden" />
          }
        >
          <AppSidebar user={user} />
        </Suspense>
        <SidebarInset id="main-content" tabIndex={-1} className="min-w-0 outline-none max-md:pb-(--mobile-nav-height)">
          <Suspense fallback={<div className="h-12 shrink-0 border-b" />}>
            <AppSidebarHeader notifications={<NotificationCenter />} />
          </Suspense>
          {/* Mode layout header (pilihan di menu akun): pengganti sidebar + header di atas.
              Hanya salah satu shell yang merender (lihat useLayoutMode). */}
          <Suspense fallback={null}>
            <AppHeader user={user} notifications={<NotificationCenter />} />
          </Suspense>
          {/* Mode floating window (tombol di header): window mengambang di atas konten. */}
          <WindowLayer />
          {children}
        </SidebarInset>
        {/* Hanya bekerja di halaman yang dimuat di dalam floating window. */}
        <Suspense fallback={null}>
          <WindowBridge />
        </Suspense>
        <Suspense fallback={null}>
          <MobileNavigationMenu />
        </Suspense>
      </SidebarProvider>
      </AppHeaderTitleProvider>
    </>
  );
}
