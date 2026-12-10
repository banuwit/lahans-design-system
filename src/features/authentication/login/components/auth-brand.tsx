import Link from "next/link";

import { AppLogo } from "@/components/app-logo";

// Wordmark putih di pojok kiri atas panel visual (latar gelap).
export function AuthBrand() {
  return (
    <Link
      href="/dashboard"
      aria-label="Lahans"
      className="inline-flex items-center self-start rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/70"
    >
      <AppLogo tone="white" className="w-28 lg:w-32" preload />
    </Link>
  );
}
