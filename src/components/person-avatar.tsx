import type { ComponentProps } from "react";
import { UserIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type PersonAvatarProps = Omit<
  ComponentProps<typeof Avatar>,
  "size" | "children"
> & {
  name: string;
  /** Profile photo URL; initials on a tinted background when empty. */
  src?: string | null;
  /** `lg` is 36px (the height of a name line plus a small line under it), not the 40px of `Avatar`. */
  size?: "default" | "sm" | "lg";
  /** What shows without a photo: initials (default) or a neutral gray user icon. */
  fallback?: "initials" | "icon";
  className?: string;
};

export const genderTone = {
  male: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  female: "bg-primary/10 text-primary-text",
} as const;

/** First letters of the first and last word, e.g. "Andi Pratama" → "AP". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return letters
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function PersonAvatar({
  name,
  src,
  size = "default",
  fallback = "initials",
  className,
  ...props
}: PersonAvatarProps) {
  // Extra props (and the ref) reach the avatar, so it can be a tooltip trigger.
  return (
    <Avatar
      size={size}
      className={cn("data-[size=lg]:size-9", className)}
      {...props}
    >
      {src && <AvatarImage src={src} alt="" />}
      {fallback === "icon" ? (
        <AvatarFallback className="bg-muted text-muted-foreground">
          <UserIcon className="size-1/2" />
        </AvatarFallback>
      ) : (
        <AvatarFallback className={cn("font-medium", genderTone.female)}>
          {initials(name)}
        </AvatarFallback>
      )}
    </Avatar>
  );
}
