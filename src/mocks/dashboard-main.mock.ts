// Data contoh dashboard Main yang belum punya sumber mock sendiri (absensi,
// cuti, payroll, agenda). Angka sales, retur, dan karyawan dihitung langsung dari
// mock modulnya agar dashboard selalu konsisten dengan halaman modul.
import type {
  AgendaItem,
  AttendanceToday,
} from "@/features/dashboard/main/types/dashboard";

/** Tanggal acuan dashboard (data terakhir di mock invoice/retur). */
export const dashboardAsOf = "2026-12-09";

/** Rekap absensi hari ini; total harus sama dengan jumlah karyawan aktif. */
export const attendanceToday = {
  present: 54,
  late: 3,
  onLeave: 3,
  absent: 2,
} as const satisfies AttendanceToday;

export const pendingLeaveRequests = 4;

export const payrollCutoff = "2026-12-20";

/** Target penjualan Desember 2026 (Rupiah). */
export const salesTargetMonth = 2_800_000_000;

/** Penjualan harian November 2026 dalam juta Rupiah, tanggal 1–30. */
export const previousMonthDailySales = [
  70, 95, 88, 102, 64, 110, 92, 74, 85, 90, 84, 97, 101, 72, 88, 93, 79, 95, 104,
  86, 91, 77, 83, 98, 92, 85, 99, 108, 76, 72,
] as const;

/**
 * Penjualan bulanan dalam juta Rupiah. Tahun lalu lengkap (Jan–Des); tahun ini
 * baru Jan–Okt, karena November dihitung dari `previousMonthDailySales` dan
 * Desember dari invoice yang berjalan.
 */
export const monthlySalesPreviousYear = [
  1850, 1790, 1960, 2040, 2110, 1980, 2150, 2230, 2190, 2310, 2380, 2620,
] as const;

export const monthlySalesThisYear = [
  2120, 2010, 2240, 2310, 2380, 2290, 2460, 2530, 2480, 2590,
] as const;

export const dashboardAgenda = [
  {
    id: "agenda-town-hall",
    date: "2026-12-11",
    title: "Town hall akhir tahun",
    detail: "Pengumuman untuk semua cabang, 09.00 di Kantor Pusat Bandung",
    module: "Announcements",
    href: "/announcements",
  },
  {
    id: "agenda-k3",
    date: "2026-12-15",
    title: "Batas akhir modul K3 Gudang",
    detail: "41 dari 60 peserta sudah lulus",
    module: "E-Learning",
    href: "/e-learning",
    progress: 68,
  },
  {
    id: "agenda-strategy",
    date: "2026-12-17",
    title: "Review strategi Q1 2027",
    detail: "Draft OKR divisi Sales dan Production",
    module: "Strategic Management",
    href: "/strategic-management",
  },
  {
    id: "agenda-payroll",
    date: payrollCutoff,
    title: "Cut-off payroll Desember",
    detail: "Lembur dan cuti setelah tanggal ini masuk periode Januari",
    module: "Payroll",
    href: "/payroll",
  },
  {
    id: "agenda-holiday",
    date: "2026-12-25",
    title: "Libur Hari Natal",
    detail: "Cabang tutup, pengiriman dijadwalkan ulang ke 28 Des",
    module: "Calendar",
    href: "/calendar",
  },
] as const satisfies readonly AgendaItem[];
