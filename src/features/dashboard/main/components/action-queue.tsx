import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { ActionItem, StatusTone } from "../types/dashboard";

const toneClass: Record<StatusTone, string> = {
  danger: "bg-destructive",
  warning: "bg-amber-500",
  info: "bg-blue-500",
  neutral: "bg-muted-foreground/50",
};

const toneLabel: Record<StatusTone, string> = {
  danger: "Urgent",
  warning: "Needs attention",
  info: "Waiting on you",
  neutral: "Upcoming",
};

/** Cross-module to-do list, most urgent first. Each row opens its module. */
export function ActionQueue({ items }: { items: readonly ActionItem[] }) {
  return (
    <Card id="action-queue" className="h-full min-w-0 scroll-mt-24 gap-0">
      <CardHeader className="pb-4">
        <CardTitle>Action queue</CardTitle>
        <CardDescription>
          {items.length} {items.length === 1 ? "item" : "items"} across Sales, HR, and Payroll
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="flex flex-col border-t">
          {items.map((item) => (
            <li key={item.id} className="border-b last:border-b-0">
              <Link
                href={item.href}
                className="group/action flex items-start gap-3 px-(--card-spacing) py-3 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span
                  aria-hidden
                  className={cn("mt-1 h-8 w-1 shrink-0 rounded-full", toneClass[item.tone])}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="sr-only">{toneLabel[item.tone]}: </span>
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{item.detail}</span>
                </span>
                <span className="mt-0.5 flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  {item.module}
                  <ChevronRightIcon
                    aria-hidden
                    className="size-3.5 transition-transform group-hover/action:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
