import { Suspense } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppSidebarHeader } from "@/components/layout/app-sidebar-header";
import { TeamSwitcherProvider } from "@/components/layout/team-switcher";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

// Placeholder sampai session auth tersedia.
const user = { name: "User", email: "user@example.com" };

export default function BackofficeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <TeamSwitcherProvider>
      <SidebarProvider>
        {/* Sidebar & header membaca usePathname(): wajib di dalam Suspense (cacheComponents). */}
        <Suspense
          fallback={<div className="hidden w-(--sidebar-width) shrink-0 md:block" />}
        >
          <AppSidebar />
        </Suspense>
        <SidebarInset className="min-w-0">
          <Suspense fallback={<div className="h-12 shrink-0 border-b" />}>
            <AppSidebarHeader user={user} />
          </Suspense>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TeamSwitcherProvider>
  );
}
