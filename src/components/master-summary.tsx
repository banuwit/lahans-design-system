import { KpiStrip, type Kpi } from "@/components/kpi-strip";

/**
 * Empat angka ringkas di atas daftar master data yang dipakai record lain
 * (mis. tab Type/Category di Customer): jumlah, yang aktif, yang terpakai, dan
 * jumlah record yang memakainya.
 */
export function MasterSummary({
  label,
  plural,
  usedByNoun,
  rows,
  usageOf,
  ready,
}: {
  /** `aria-label` strip, mis. "Type summary". */
  label: string;
  /** Nama master data, huruf kecil jamak, mis. "types" atau "categories". */
  plural: string;
  /** Nama record yang memakainya, huruf kecil jamak, mis. "customers". */
  usedByNoun: string;
  rows: readonly { id: string; status: string }[];
  /** Jumlah record yang memakai master data dengan id ini. */
  usageOf: (id: string) => number;
  ready: boolean;
}) {
  const total = rows.length;
  const active = rows.filter((row) => row.status === "active").length;
  const inUse = rows.filter((row) => usageOf(row.id) > 0).length;
  const used = rows.reduce((sum, row) => sum + usageOf(row.id), 0);
  const percent = (count: number) =>
    total > 0 ? `${Math.round((count / total) * 100)}%` : undefined;

  const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
  const items: { label: string; value: string; hint?: string }[] = [
    { label: `Total ${plural}`, value: String(total), hint: plural },
    { label: `Active ${plural}`, value: String(active), hint: percent(active) },
    { label: `${capitalize(plural)} in use`, value: String(inUse), hint: percent(inUse) },
    {
      label: `${capitalize(usedByNoun)} assigned`,
      value: String(used),
      hint: `across all ${plural}`,
    },
  ];

  const kpis: Kpi[] = items.map((item) => ({
    label: item.label,
    value: ready ? item.value : "–",
    context: ready ? item.hint : undefined,
  }));

  return <KpiStrip label={label} items={kpis} />;
}
