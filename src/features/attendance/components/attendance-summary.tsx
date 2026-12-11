import { KpiStrip, type Kpi } from "@/components/kpi-strip";

import type { AttendanceRecord, AttendanceStatus } from "../types/attendance";

function count(
  rows: readonly AttendanceRecord[],
  ...statuses: AttendanceStatus[]
) {
  return rows.filter((row) => statuses.includes(row.status)).length;
}

/** Empat angka ringkas absensi pada tanggal terpilih. */
export function AttendanceSummary({
  rows,
  ready,
}: {
  rows: readonly AttendanceRecord[];
  ready: boolean;
}) {
  const total = rows.length;
  const counts = [
    { label: "Checked in", count: count(rows, "on-time", "late") },
    { label: "Late", count: count(rows, "late") },
    { label: "Absent", count: count(rows, "absent") },
    { label: "On leave", count: count(rows, "leave") },
  ];
  const items: Kpi[] = counts.map((item) => ({
    label: item.label,
    value: ready ? String(item.count) : "–",
    context: ready && total > 0 ? `of ${total}` : undefined,
  }));

  return <KpiStrip label="Attendance summary" items={items} />;
}
