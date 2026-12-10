import Link from "next/link";

import { AppLogo } from "@/components/app-logo";

export function AuthBrand() {
  return (
    <Link
      href="/dashboard"
      aria-label="Lahans"
      className="inline-flex items-center self-start rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <AppLogo className="w-36" preload />
    </Link>
  );
}
