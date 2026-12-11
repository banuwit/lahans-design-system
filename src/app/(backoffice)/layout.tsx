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

// Placeholder sampai session auth tersedia.
const user = { name: "User", email: "user@example.com" };

export default function BackofficeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* Terapkan primary color aplikasi dan mode layout tersimpan sebelum paint
          (lihat AppSwitcher dan layout-mode-config). */}
      <script
        dangerouslySetInnerHTML={{
          __html: appThemeScript() + layoutModeScript(),
        }}
      />
      {/* --mobile-nav-height: tinggi bar navigasi bawah, dipakai konten dan bar aksi sticky. */}
      <AppHeaderTitleProvider>
      <SidebarProvider className="max-md:[--mobile-nav-height:calc(3.25rem_+_max(0.5rem,env(safe-area-inset-bottom)))]">
        {/* Sidebar & header membaca usePathname(): wajib di dalam Suspense (cacheComponents). */}
        <Suspense
          fallback={
            <div className="hidden w-(--sidebar-width) shrink-0 md:block md:in-data-[layout=header]:hidden" />
          }
        >
          <AppSidebar />
        </Suspense>
        <SidebarInset className="min-w-0 max-md:pb-(--mobile-nav-height)">
          <Suspense fallback={<div className="h-12 shrink-0 border-b" />}>
            <AppSidebarHeader user={user} notifications={<NotificationCenter />} />
          </Suspense>
          {/* Mode layout header (pilihan di menu akun): pengganti sidebar + header di atas.
              Hanya salah satu shell yang merender (lihat useLayoutMode). */}
          <Suspense fallback={null}>
            <AppHeader user={user} notifications={<NotificationCenter />} />
          </Suspense>
          {children}
        </SidebarInset>
        <Suspense fallback={null}>
          <MobileNavigationMenu />
        </Suspense>
      </SidebarProvider>
      </AppHeaderTitleProvider>
    </>
  );
}
