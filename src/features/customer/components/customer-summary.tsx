import { KpiStrip, type Kpi } from "@/components/kpi-strip";

import type { Customer } from "../types/customer";
import { creditOf, formatAmount } from "../utils/customer-format";

type SummaryItem = {
  label: string;
  value: string;
  hint?: string;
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
    },
    {
      label: "Active customers",
      value: String(active),
      hint: percent(active),
    },
    {
      label: "Over credit limit",
      value: String(overLimit),
      hint: percent(overLimit),
    },
    {
      label: "Total outstanding",
      value: formatAmount(outstanding),
      hint: "IDR",
    },
  ];

  const kpis: Kpi[] = items.map((item) => ({
    label: item.label,
    value: ready ? item.value : "–",
    context: ready ? item.hint : undefined,
  }));

  return <KpiStrip label="Customer summary" items={kpis} />;
}
