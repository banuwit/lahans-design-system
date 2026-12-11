import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { AppHeaderBreadcrumb } from "@/components/layout/app-header-title";
import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageHeadingProps = {
  title: string;
  currentPage: string;
  titleClassName?: string;
  /** Parent page. Renders a back link left of the title (a real link, so it opens in a new tab too). */
  backHref?: string;
  /** Runs before going back; call `preventDefault()` to stay (e.g. unsaved changes). */
  onBack?: (event: MouseEvent<HTMLElement>) => void;
  children?: ReactNode;
};

export function PageHeading({
  title,
  currentPage,
  titleClassName,
  backHref,
  onBack,
  children,
}: PageHeadingProps) {
  return (
    // Desktop (md+): breadcrumb pindah ke header (AppHeaderBreadcrumb); di sini tinggal
    // Back + judul + aksi. Mobile: breadcrumb induk di atas judul.
    <div className="flex flex-col gap-1">
      <AppHeaderBreadcrumb>
        <NavigationBreadcrumb currentPage={currentPage} className="text-sm" />
      </AppHeaderBreadcrumb>
      {/* Mobile dan mode layout header (tanpa slot breadcrumb di header): di sini. */}
      <div className="md:hidden md:in-data-[layout=header]:block">
        <NavigationBreadcrumb currentPage={currentPage} />
      </div>
      <div
        data-slot="page-heading-content"
        // min-h-9 = tinggi tombol aksi: baris judul sama tingginya dengan atau tanpa aksi.
        className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {backHref && (
            <Button
              variant="outline"
              size="icon-sm"
              nativeButton={false}
              aria-label="Back"
              title="Back"
              onClick={onBack}
              render={<Link href={backHref} />}
            >
              <ArrowLeftIcon />
            </Button>
          )}
          <h1
            className={cn(
              "min-w-0 font-heading",
              titleClassName ?? "text-2xl font-semibold tracking-tight",
            )}
          >
            {title}
          </h1>
        </div>
        {children && (
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        )}
      </div>
    </div>
  );
}
