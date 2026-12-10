import type { CheckedInRecord, LngLat } from "../types/attendance";

/** Mulai zoom ini setiap pegawai tampil sebagai pin sendiri (skala gedung). */
export const CLUSTER_OFF_ZOOM = 17;

/** Jarak layar (px) di mana dua pin foto dianggap bertumpuk. */
const CLUSTER_RADIUS = 52;

export type PinGroup = {
  /** Id pegawai untuk pin tunggal; `cluster:` + id anggota pertama + jumlah untuk kelompok. */
  key: string;
  position: LngLat;
  /** Urut jam check-in, paling awal dulu. */
  members: CheckedInRecord[];
};

/** Web Mercator ke piksel dunia pada `zoom`, dengan ubin 512 px seperti MapLibre. */
function project([lng, lat]: LngLat, zoom: number): [number, number] {
  const size = 512 * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return [
    ((lng + 180) / 360) * size,
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  ];
}

/**
 * Kelompokkan pin yang akan saling menutupi pada `zoom`. Greedy per titik:
 * cukup untuk puluhan sampai ratusan pegawai dan hasilnya stabil antar render.
 */
export function clusterPins(records: readonly CheckedInRecord[], zoom: number): PinGroup[] {
  if (zoom >= CLUSTER_OFF_ZOOM) {
    return records.map((record) => ({
      key: record.employee.id,
      position: record.checkIn.position,
      members: [record],
    }));
  }
  const seeds: { x: number; y: number; members: CheckedInRecord[] }[] = [];
  for (const record of records) {
    const [x, y] = project(record.checkIn.position, zoom);
    const seed = seeds.find((item) => Math.hypot(item.x - x, item.y - y) <= CLUSTER_RADIUS);
    if (seed) seed.members.push(record);
    else seeds.push({ x, y, members: [record] });
  }
  return seeds.map(({ members }) => {
    const first = members[0]!;
    if (members.length === 1) {
      return { key: first.employee.id, position: first.checkIn.position, members };
    }
    const lng = members.reduce((sum, item) => sum + item.checkIn.position[0], 0) / members.length;
    const lat = members.reduce((sum, item) => sum + item.checkIn.position[1], 0) / members.length;
    return { key: `cluster:${first.employee.id}:${members.length}`, position: [lng, lat], members };
  });
}
