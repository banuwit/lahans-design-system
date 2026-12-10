"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

// Kembali ke halaman sebelumnya. Jika tidak ada riwayat (mis. URL dibuka di tab
// baru), arahkan ke `fallbackHref`.
export function BackButton({
  fallbackHref = "/",
  children = "Go back",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  fallbackHref?: string;
}) {
  const router = useRouter();

  return (
    <Button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallbackHref);
      }}
      {...props}
    >
      <ArrowLeftIcon data-icon="inline-start" />
      {children}
    </Button>
  );
}
