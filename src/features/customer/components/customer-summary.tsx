import type { LucideIcon } from "lucide-react";
import { CircleAlertIcon, UserCheckIcon, UsersIcon, WalletIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Customer } from "../types/customer";
import { creditOf, formatAmount } from "../utils/customer-format";

type SummaryItem = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  /** Warna kotak ikon. */
  tone: string;
};

/** Empat angka ringkas di atas daftar customer. */
export function CustomerSummary({
  rows,
  ready,
}: {
  rows: readonly Customer[];
  ready: boolean;
}) {
  const total = rows.length;
  const percent = (count: number) =>
    total > 0 ? `${Math.round((count / total) * 100)}%` : undefined;
  const active = rows.filter((row) => row.status === "active").length;
  const overLimit = rows.filter((row) => creditOf(row) === "over").length;
  const outstanding = rows.reduce((sum, row) => sum + row.outstanding, 0);

  const items: SummaryItem[] = [
    {
      label: "Total customers",
      value: String(total),
      hint: "customers",
      icon: UsersIcon,
      tone: "bg-primary/10 text-primary-text",
    },
    {
      label: "Active customers",
      value: String(active),
      hint: percent(active),
      icon: UserCheckIcon,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Over credit limit",
      value: String(overLimit),
      hint: percent(overLimit),
      icon: CircleAlertIcon,
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    },
    {
      label: "Total outstanding",
      value: formatAmount(outstanding),
      hint: "IDR",
      icon: WalletIcon,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
  ];

  return (
    <section
      aria-label="Customer summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => {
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
              <p className="flex min-w-0 items-baseline gap-1.5">
                <span className="truncate text-2xl font-semibold tracking-tight tabular-nums">
                  {ready ? item.value : "–"}
                </span>
                {ready && item.hint && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {item.hint}
                  </span>
                )}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
