import {
  attendanceShiftEnd,
  attendanceShiftStart,
  attendanceSites,
  femaleFirstNames,
  selfiePhotoUrl,
} from "@/mocks/attendance.mock";
import type { Employee } from "@/features/employee/types/employee";
import { departmentInfo } from "@/features/employee/utils/employee-options";
import type { AttendanceRecord, AttendanceStatus, LngLat } from "../types/attendance";

// Pratinjau frontend-only: absensi dibangkitkan dari daftar pegawai secara
// deterministik per (pegawai, tanggal), sehingga tanggal yang sama selalu sama.
// Saat API tersedia, ganti useAttendance() tanpa mengubah komponen.

/** FNV-1a 32-bit. */
function hash(text: string) {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

/** mulberry32: angka acak 0–1 yang bisa diulang dari seed. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toMinutes(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Geser titik sejauh `meters` ke arah acak. */
function offset([lng, lat]: LngLat, meters: number, angle: number): LngLat {
  const dLat = (meters * Math.cos(angle)) / 111_320;
  const dLng = (meters * Math.sin(angle)) / (111_320 * Math.cos((lat * Math.PI) / 180));
  return [lng + dLng, lat + dLat];
}

/** Peluang hadir menurut hari: Sabtu setengah hari, Minggu hanya shift produksi. */
function presenceRate(date: string, department: Employee["department"]) {
  const day = new Date(`${date}T00:00:00`).getDay();
  if (day === 0) return department === "production" || department === "warehouse" ? 0.35 : 0.04;
  if (day === 6) return 0.45;
  return 0.9;
}

/** Pegawai lapangan lebih sering check-in di luar kantor. */
const fieldDepartments: ReadonlySet<Employee["department"]> = new Set([
  "sales",
  "marketing-strategy",
]);

export function generateAttendance(
  employees: readonly Employee[],
  date: string,
): AttendanceRecord[] {
  const shiftStart = toMinutes(attendanceShiftStart);
  const shiftEnd = toMinutes(attendanceShiftEnd);
  return employees
    .filter((employee) => employee.status === "active" && employee.joinDate <= date)
    .map((employee) => {
      const next = random(hash(`${employee.id}:${date}`));
      const site = attendanceSites[employee.branch || "kantor-pusat-bandung"];
      const base = {
        id: `${employee.id}:${date}`,
        date,
        employee: {
          id: employee.id,
          employeeId: employee.employeeId,
          name: employee.name,
          position: employee.position,
          department: departmentInfo[employee.department].label,
          branch: site.name,
        },
      };

      const presence = next();
      if (presence > presenceRate(date, employee.department)) {
        const status: AttendanceStatus = next() < 0.4 ? "leave" : "absent";
        return { ...base, status, checkIn: null, checkOut: null };
      }

      const late = next() < 0.18;
      const minutes = late
        ? shiftStart + 1 + Math.floor(next() * 75)
        : shiftStart - 50 + Math.floor(next() * 50);
      const field = fieldDepartments.has(employee.department) && next() < 0.6;
      const distance = field ? 900 + next() * 4500 : 10 + next() * 110;
      const position = offset(site.position, distance, next() * Math.PI * 2);
      const firstName = employee.name.split(" ")[0] ?? "";
      const gender = femaleFirstNames.has(firstName) ? "women" : "men";
      const checkOutMinutes = shiftEnd - 10 + Math.floor(next() * 90);
      // Sebagian kecil check-in tanpa foto selfie (contoh avatar default).
      const hasSelfie = next() >= 0.2;

      return {
        ...base,
        status: (late ? "late" : "on-time") as AttendanceStatus,
        checkIn: {
          time: toTime(minutes),
          position,
          accuracy: Math.round(4 + next() * (field ? 26 : 12)),
          photoUrl: hasSelfie ? selfiePhotoUrl(gender, hash(employee.id)) : null,
          location: field ? ("field" as const) : ("office" as const),
          address: field
            ? `Field visit · ${(distance / 1000).toFixed(1)} km from ${site.name}`
            : site.name,
        },
        checkOut: toTime(checkOutMinutes),
      };
    })
    .sort((left, right) => {
      // Yang check-in tampil lebih dulu, urut jam; sisanya urut nama.
      if (left.checkIn && right.checkIn) return left.checkIn.time.localeCompare(right.checkIn.time);
      if (left.checkIn) return -1;
      if (right.checkIn) return 1;
      return left.employee.name.localeCompare(right.employee.name);
    });
}
