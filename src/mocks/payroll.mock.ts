import type { Employee } from "@/features/employee/types/employee";

// Data awal frontend-only; slip dibentuk dari data pegawai oleh usePayroll()
// dan perubahan disimpan di localStorage.

/** Gaji pokok dasar per golongan; tiap pegawai mendapat selisih kecil dari NIK-nya. */
export const payrollGradeSalary = {
  manager: 14_500_000,
  supervisor: 8_200_000,
  staff: 6_500_000,
  "non-staff": 4_600_000,
  operator: 4_300_000,
} satisfies Record<Employee["grade"], number>;

/** Tunjangan makan per hari kerja. */
export const payrollMealAllowancePerDay = 15_000;

/** Penggajian contoh; `employees` = jumlah pegawai aktif pertama yang ikut diproses. */
export const payrollSeeds = [
  {
    id: "202612",
    title: "Payroll for December 2026",
    processDate: "2026-12-02",
    periodStart: "2026-11-22",
    periodEnd: "2026-12-21",
    workDays: 25,
    scope: "selected",
    employees: 3,
    active: false,
  },
  {
    id: "202611",
    title: "Payroll for November 2026",
    processDate: "2026-11-16",
    periodStart: "2026-10-22",
    periodEnd: "2026-11-21",
    workDays: 26,
    scope: "all",
    employees: 19,
    active: false,
  },
  {
    id: "202610",
    title: "Payroll for October 2026",
    processDate: "2026-10-24",
    periodStart: "2026-09-22",
    periodEnd: "2026-10-21",
    workDays: 26,
    scope: "all",
    employees: 18,
    active: true,
  },
  {
    id: "202609",
    title: "Payroll for September 2026",
    processDate: "2026-09-23",
    periodStart: "2026-08-22",
    periodEnd: "2026-09-21",
    workDays: 25,
    scope: "all",
    employees: 18,
    active: true,
  },
] satisfies {
  id: string;
  title: string;
  processDate: string;
  periodStart: string;
  periodEnd: string;
  workDays: number;
  scope: "all" | "selected" | "branch";
  employees: number;
  active: boolean;
}[];
