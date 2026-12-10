"use client";

import { useState } from "react";

import { ChartPeriodTabs } from "@/components/chart/chart-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { BreakdownRow } from "../types/sales-dashboard";
import { formatRupiahCompact } from "../utils/format";
import { BarList } from "./bar-list";

const views = [
  { value: "branch", label: "Branch" },
  { value: "segment", label: "Segment" },
  { value: "salesperson", label: "Sales rep" },
] as const;

type View = (typeof views)[number]["value"];

/** Where this month's sales come from, cut by branch, customer segment, or salesperson. */
export function SalesBreakdown({
  data,
}: {
  data: Record<View, readonly BreakdownRow[]>;
}) {
  const [view, setView] = useState<View>("branch");
  const rows = data[view];

  return (
    <Card className="h-full min-w-0">
      {/* Flex, bukan grid bawaan: tab turun ke bawah judul saat card terlalu sempit. */}
      <CardHeader className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
        <CardTitle>Where sales come from</CardTitle>
        <ChartPeriodTabs label="Break down by" value={view} options={views} onValueChange={setView} />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <BarList
          items={rows}
          format={formatRupiahCompact}
          unit="invoice"
          emptyText="No invoices to break down yet."
        />
      </CardContent>
    </Card>
  );
}
