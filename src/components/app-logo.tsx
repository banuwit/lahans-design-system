import Image from "next/image";

import { cn } from "@/lib/utils";

// Wordmark LAHANS. "color" (merah) untuk permukaan terang/netral; "white" untuk
// permukaan berwarna seperti sidebar yang mengikuti warna aplikasi.
export function AppLogo({
  className,
  preload,
  tone = "color",
}: {
  className?: string;
  preload?: boolean;
  tone?: "color" | "white";
}) {
  return (
    <span className={cn("inline-flex shrink-0", className)}>
      <Image
        src={`/assets/logo-lahans-${tone}.png`}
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
