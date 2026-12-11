import { KpiStrip } from "@/components/kpi-strip";

export type PayrollStat = {
  label: string;
  value: string;
  unit?: string;
};

/** Empat angka ringkas di atas daftar atau detail penggajian. */
export function PayrollStatCards({
  label,
  items,
  ready,
}: {
  label: string;
  items: readonly PayrollStat[];
  ready: boolean;
}) {
  return (
    <KpiStrip
      label={label}
      items={items.map((item) => ({
        label: item.label,
        value: ready ? item.value : "–",
        context: ready ? item.unit : undefined,
      }))}
    />
  );
}
