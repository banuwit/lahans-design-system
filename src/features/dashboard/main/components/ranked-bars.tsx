import Link from "next/link";
import type { ReactNode } from "react";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import type { RankedValue } from "../types/dashboard";

/**
 * A ranked list with proportional bars, for "who contributes most" questions
 * (sales by branch, headcount by division). Values are always shown as text.
 */
export function RankedBars({
  title,
  description,
  items,
  format,
  link,
  emptyText = "No data yet.",
  footer,
}: {
  title: string;
  description: string;
  items: readonly RankedValue[];
  format: (value: number) => string;
  link: { href: string; label: string };
  emptyText?: string;
  footer?: ReactNode;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <Card className="h-full min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Link
            href={link.href}
            className="text-sm text-primary-text underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {link.label}
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <ol className="flex flex-col gap-3">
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
              </li>
            ))}
          </ol>
        )}
        {footer}
      </CardContent>
    </Card>
  );
}
