import Image from "next/image";

import { cn } from "@/lib/utils";

// Wordmark LAHANS (merah). Satu varian berwarna, kontras cukup di permukaan
// terang maupun gelap (sidebar, panel login).
export function AppLogo({
  className,
  preload,
}: {
  className?: string;
  preload?: boolean;
}) {
  return (
    <span className={cn("inline-flex shrink-0", className)}>
      <Image
        src="/assets/logo-lahans-color.png"
        alt="Lahans"
        width={410}
        height={88}
        preload={preload}
        data-slot="app-logo"
        className="h-auto w-full"
      />
    </span>
  );
}
