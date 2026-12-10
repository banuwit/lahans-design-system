import type { ComponentProps } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BadgeTone =
  "emerald" | "blue" | "amber" | "orange" | "violet" | "rose" | "slate";

// Full class names so Tailwind keeps them. Light: 50 surface, 200 border, 700 text;
// dark: 950 surface, 900 border, 300 text, so every tone follows dark mode by itself.
const toneClasses: Record<BadgeTone, string> = {
  emerald:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  blue: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  orange:
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300",
  violet:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
  rose: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  slate:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300",
};

/**
 * Small colored label for a status, flag, or category ("Active", "Default",
 * "Group"). Pick the `tone` by meaning: `emerald` for on/healthy, `amber` for
 * a warning, `blue` for a highlight, `slate` (default) for neutral/off.
 * Follows light and dark mode, unlike a badge painted with stored hex colors.
 */
export function StatusBadge({
  tone = "slate",
  className,
  ...props
}: Omit<ComponentProps<typeof Badge>, "variant"> & { tone?: BadgeTone }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", toneClasses[tone], className)}
      {...props}
    />
  );
}

/** Hex text/background pairs of stored badge colors that match a tone. */
const toneColors: { tone: BadgeTone; text: string; background: string }[] = [
  { tone: "emerald", text: "#047857", background: "#ecfdf5" },
  { tone: "blue", text: "#1d4ed8", background: "#eff6ff" },
  { tone: "amber", text: "#b45309", background: "#fffbeb" },
  { tone: "orange", text: "#c2410c", background: "#fff7ed" },
  { tone: "violet", text: "#6d28d9", background: "#f5f3ff" },
  { tone: "slate", text: "#475569", background: "#f1f5f9" },
  { tone: "rose", text: "#be123c", background: "#fff1f2" },
];

/**
 * The tone whose stored colors these are, if any. Stored hex colors cannot
 * follow dark mode, so a match can be rendered as a `StatusBadge` instead.
 */
export function toneForColors(
  text: string | null,
  background: string | null,
): BadgeTone | undefined {
  return toneColors.find(
    (entry) =>
      entry.text === text?.toLowerCase() &&
      entry.background === background?.toLowerCase(),
  )?.tone;
}
