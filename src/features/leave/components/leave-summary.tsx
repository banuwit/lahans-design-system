import { KpiStrip, type Kpi } from "@/components/kpi-strip";

import type { LeaveRow } from "../types/leave";

type SummaryItem = {
  label: string;
  count: number;
  unit: string;
};

/** Empat angka ringkas di atas daftar cuti. */
export function LeaveSummary({
  rows,
  ready,
  today,
}: {
  rows: readonly LeaveRow[];
  ready: boolean;
  /** `yyyy-MM-dd`; kosong saat prerender. */
  today: string;
}) {
  const month = today.slice(0, 7);
  const items: SummaryItem[] = [
    {
      label: "To review",
      count: rows.filter((row) => row.status === "pending").length,
      unit: "requests",
    },
    {
      label: "On leave today",
      count: rows.filter(
        (row) =>
          row.status === "approved" &&
          row.startDate <= today &&
          today <= row.endDate,
      ).length,
      unit: "people",
    },
    {
      label: "Approved",
      count: rows.filter(
        (row) =>
          row.status === "approved" && row.reviewedAt.slice(0, 7) === month,
      ).length,
      unit: "this month",
    },
    {
      label: "Rejected",
      count: rows.filter(
        (row) =>
          row.status === "rejected" && row.reviewedAt.slice(0, 7) === month,
      ).length,
      unit: "this month",
    },
  ];
  const show = ready && !!today;
  const kpis: Kpi[] = items.map((item) => ({
    label: item.label,
    value: show ? String(item.count) : "–",
    context: show ? item.unit : undefined,
  }));

  return <KpiStrip label="Leave summary" items={kpis} />;
}
