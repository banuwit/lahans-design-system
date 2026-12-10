import type { Employee } from "@/features/employee/types/employee";
import type { LngLat } from "@/features/attendance/types/attendance";

type Branch = Exclude<Employee["branch"], "">;

// Data awal frontend-only: titik kantor cabang untuk geofence check-in.
export const attendanceSites = {
  "kantor-pusat-bandung": { name: "Bandung Head Office", position: [107.6191, -6.9175] },
  cirebon: { name: "Cirebon Branch", position: [108.5523, -6.732] },
  garut: { name: "Garut Branch", position: [107.9087, -7.2279] },
  purwakarta: { name: "Purwakarta Branch", position: [107.4433, -6.5569] },
  tasikmalaya: { name: "Tasikmalaya Branch", position: [108.2207, -7.3274] },
} satisfies Record<Branch, { name: string; position: LngLat }>;

/** Jam masuk kerja; check-in setelahnya tercatat terlambat. */
export const attendanceShiftStart = "08:00";
export const attendanceShiftEnd = "17:00";

/** Nama depan perempuan di data pegawai, agar foto selfie contoh cocok. */
export const femaleFirstNames: ReadonlySet<string> = new Set([
  "Anisa", "Bella", "Citra", "Dewi", "Dina", "Elsa", "Fitri", "Gita", "Hana",
  "Indah", "Intan", "Kartika", "Laras", "Lina", "Maya", "Mega", "Melati",
  "Nadia", "Niken", "Putri", "Qori", "Ratna", "Rina", "Sari", "Sinta", "Siti",
  "Sulis", "Ulfa", "Vina", "Wulan", "Yanti", "Zahra",
]);

/** Foto contoh (randomuser.me), dipilih per pegawai; nomor 0–99. */
export function selfiePhotoUrl(gender: "men" | "women", index: number) {
  return `https://randomuser.me/api/portraits/${gender}/${index % 100}.jpg`;
}
