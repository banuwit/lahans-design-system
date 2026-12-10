import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PayrollStat = {
  label: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  tone: "emerald" | "sky" | "amber" | "violet";
};

const tones: Record<PayrollStat["tone"], string> = {
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
};

/** Empat angka ringkas (pola ringkasan Pengumuman). */
export function PayrollStatCards({
  label,
  items,
  ready,
}: {
  label: string;
  items: readonly PayrollStat[];
  ready: boolean;
}) {
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className="flex-row items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4"
          >
            <span
              aria-hidden
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-xl sm:size-11",
                tones[item.tone],
              )}
            >
              <Icon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-sm text-muted-foreground">{item.label}</p>
              <p className="flex min-w-0 items-baseline gap-1.5">
                <span className="truncate text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
                  {ready ? item.value : "–"}
                </span>
                {ready && item.unit && (
                  <span className="truncate text-xs text-muted-foreground">{item.unit}</span>
                )}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
