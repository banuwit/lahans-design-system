import type { LucideIcon } from "lucide-react";
import { MapPinOffIcon, UserCheckIcon, UserXIcon, UsersIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { Employee } from "../types/employee";

type SummaryItem = {
  label: string;
  count: number;
  icon: LucideIcon;
  /** Warna kotak ikon. */
  tone: string;
};

/** Empat angka ringkas di atas daftar pegawai. */
export function EmployeeSummary({
  rows,
  ready,
}: {
  rows: readonly Employee[];
  ready: boolean;
}) {
  const total = rows.length;
  const items: SummaryItem[] = [
    {
      label: "Total employees",
      count: total,
      icon: UsersIcon,
      tone: "bg-primary/10 text-primary-text",
    },
    {
      label: "Active employees",
      count: rows.filter((row) => row.status === "active").length,
      icon: UserCheckIcon,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Inactive employees",
      count: rows.filter((row) => row.status === "inactive").length,
      icon: UserXIcon,
      tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
    },
    {
      label: "No branch yet",
      count: rows.filter((row) => !row.branch).length,
      icon: MapPinOffIcon,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
  ];

  return (
    <section
      aria-label="Employee summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="flex-row items-center gap-4 px-5 py-4">
            <span
              aria-hidden
              className={cn("grid size-11 shrink-0 place-items-center rounded-xl", item.tone)}
            >
              <Icon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-sm text-muted-foreground">{item.label}</p>
              <p className="flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">
                  {ready ? item.count : "–"}
                </span>
                {ready && index > 0 && total > 0 && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {Math.round((item.count / total) * 100)}%
                  </span>
                )}
                {ready && index === 0 && (
                  <span className="text-xs text-muted-foreground">people</span>
                )}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
