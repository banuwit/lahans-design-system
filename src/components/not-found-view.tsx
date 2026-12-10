import Link from "next/link";
import { CompassIcon, LayoutDashboardIcon } from "lucide-react";

import { AppLogo } from "@/components/app-logo";
import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

// Tampilan 404 default. Tetap Server Component; satu-satunya bagian client adalah
// BackButton yang kecil, karena not-found.tsx ikut dikirim ke setiap route.
// - "standalone": halaman penuh dengan logo (root app/not-found.tsx).
// - "shell": mengisi area konten di dalam sidebar + header backoffice.
export function NotFoundView({
  homeHref = "/dashboard",
  homeLabel = "Back to dashboard",
  variant = "standalone",
}: {
  homeHref?: string;
  homeLabel?: string;
  variant?: "standalone" | "shell";
}) {
  return (
    <main
      className={cn(
        "flex flex-col items-center justify-center gap-10 px-6 py-12",
        variant === "standalone" ? "min-h-svh bg-background" : "flex-1",
      )}
    >
      {variant === "standalone" && <AppLogo className="w-32" />}

      <Empty className="max-w-md flex-none p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CompassIcon />
          </EmptyMedia>
          <p className="text-6xl font-semibold tracking-tight text-primary tabular-nums">
            404
          </p>
          <EmptyTitle>Page not found</EmptyTitle>
          <EmptyDescription>
            The page you are looking for doesn&apos;t exist, has been moved, or the
            URL is mistyped.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row flex-wrap justify-center gap-2">
          <BackButton variant="outline" fallbackHref={homeHref} />
          <Button nativeButton={false} render={<Link href={homeHref} />}>
            <LayoutDashboardIcon data-icon="inline-start" />
            {homeLabel}
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
