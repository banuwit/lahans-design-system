import type { CSSProperties } from "react";
import { UserIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Foto selfie check-in; avatar default abu-abu bila pegawai tidak melampirkan foto.
 * `className` mengatur ukuran dan bentuk, sama seperti pada `<img>`.
 */
export function SelfieImage({
  photoUrl,
  alt = "",
  className,
  style,
}: {
  photoUrl: string | null;
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  if (!photoUrl)
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "grid place-items-center bg-muted text-muted-foreground",
          className,
        )}
        style={style}
      >
        <UserIcon className="size-1/2" />
      </span>
    );
  return (
    // Foto dari URL eksternal API absensi; next/image butuh remotePatterns per host.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={alt}
      loading="lazy"
      draggable={false}
      className={className}
      style={style}
    />
  );
}
