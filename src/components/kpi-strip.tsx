import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type KpiDelta = {
  value: string;
  direction: "up" | "down" | "flat";
  sentiment: "good" | "bad" | "neutral";
};

export type Kpi = {
  label: string;
  value: string;
  delta?: KpiDelta;
  /** Short text after the delta, e.g. "vs November". */
  context?: string;
  /** 0–1; draws a thin meter under the value. */
  progress?: number;
};

const sentimentClass = {
  good: "text-success",
  bad: "text-destructive",
  neutral: "text-muted-foreground",
} as const;

const directionLabel = {
  up: "Increased by",
  down: "Decreased by",
  flat: "Unchanged at",
} as const;

/** A change whose color follows its meaning, not its sign. */
function Delta({ delta }: { delta: KpiDelta }) {
  const Icon =
    delta.direction === "up"
      ? ArrowUpRightIcon
      : delta.direction === "down"
        ? ArrowDownRightIcon
        : MinusIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium whitespace-nowrap tabular-nums",
        sentimentClass[delta.sentiment],
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{directionLabel[delta.direction]} </span>
      {delta.value}
    </span>
  );
}

/**
 * Headline numbers as one ruled strip: cells share a surface and are separated
 * by hairlines, so the row reads as a single statement.
 */
export function KpiStrip({
  items,
  label = "Key metrics",
}: {
  items: readonly Kpi[];
  /** Accessible name of the strip, e.g. "Employee summary". */
  label?: string;
}) {
  return (
    <section
      aria-label={label}
      className="shrink-0 overflow-hidden rounded-xl bg-border shadow-surface"
    >
      <ul className="grid grid-cols-2 gap-px xl:grid-cols-4">
        {items.map((item) => (
          <li key={item.label} className="min-w-0 bg-card">
            <div className="flex h-full flex-col gap-1.5 px-4 py-4 sm:px-5">
              <span className="truncate text-sm text-muted-foreground">{item.label}</span>
              <span className="font-heading text-xl leading-tight font-semibold tracking-tight tabular-nums sm:text-2xl">
                {item.value}
              </span>
              {item.progress !== undefined && (
                <span className="block h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(Math.max(item.progress, 0), 1) * 100}%` }}
                  />
                </span>
              )}
              {(item.delta || item.context) && (
                <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                  {item.delta && <Delta delta={item.delta} />}
                  {item.context && <span>{item.context}</span>}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
