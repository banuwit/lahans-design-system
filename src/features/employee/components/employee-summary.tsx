import { KpiStrip, type Kpi } from "@/components/kpi-strip";

import type { Employee } from "../types/employee";

/** Empat angka ringkas di atas daftar pegawai. */
export function EmployeeSummary({
  rows,
  ready,
}: {
  rows: readonly Employee[];
  ready: boolean;
}) {
  const total = rows.length;
  const share = (count: number) =>
    total > 0 ? `${Math.round((count / total) * 100)}% of all` : undefined;
  const counts = [
    { label: "Total employees", count: total, context: "people" },
    {
      label: "Active employees",
      count: rows.filter((row) => row.status === "active").length,
    },
    {
      label: "Inactive employees",
      count: rows.filter((row) => row.status === "inactive").length,
    },
    { label: "No branch yet", count: rows.filter((row) => !row.branch).length },
  ];
  const items: Kpi[] = counts.map((item) => ({
    label: item.label,
    value: ready ? String(item.count) : "–",
    context: ready ? (item.context ?? share(item.count)) : undefined,
  }));

  return <KpiStrip label="Employee summary" items={items} />;
}
