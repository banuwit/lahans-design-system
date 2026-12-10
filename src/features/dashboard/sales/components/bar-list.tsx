import type { BreakdownRow } from "../types/sales-dashboard";
import { formatPercent, plural } from "../utils/format";

/**
 * Ranked rows with proportional bars: the leader is solid, the rest lighter.
 * Every value is also written out, so the bars are never the only carrier.
 */
export function BarList({
  items,
  format,
  unit,
  emptyText,
}: {
  items: readonly BreakdownRow[];
  format: (value: number) => string;
  /** Singular noun for the count under each row, e.g. "invoice". */
  unit: string;
  emptyText: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className="flex flex-col gap-3.5">
      {items.map((item, index) => (
        <li key={item.label} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{item.label}</span>
            <span className="shrink-0 font-medium tabular-nums">{format(item.value)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={index === 0 ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-primary/45"}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
          <div className="flex justify-between gap-3 text-xs text-muted-foreground tabular-nums">
            <span>{plural(item.count, unit)}</span>
            <span>{formatPercent(item.share, 1)}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
