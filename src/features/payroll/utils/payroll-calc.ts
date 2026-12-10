import type { Employee } from "@/features/employee/types/employee";
import {
  payrollGradeSalary,
  payrollMealAllowancePerDay,
} from "@/mocks/payroll.mock";
import type {
  PayrollBatch,
  PayrollSlip,
  PayrollSlipTotals,
} from "../types/payroll";

/** Plafon upah BPJS Kesehatan dan Jaminan Pensiun (2026). */
const BPJS_HEALTH_CAP = 12_000_000;
const BPJS_PENSION_CAP = 10_547_400;

// PPh 21 TER kategori A: [batas atas bruto sebulan, tarif].
const TER_A: [number, number][] = [
  [5_400_000, 0], [5_650_000, 0.0025], [5_950_000, 0.005], [6_300_000, 0.0075],
  [6_750_000, 0.01], [7_500_000, 0.0125], [8_550_000, 0.015], [9_650_000, 0.0175],
  [10_050_000, 0.02], [10_350_000, 0.0225], [10_700_000, 0.025], [11_050_000, 0.03],
  [11_600_000, 0.035], [12_500_000, 0.04], [13_750_000, 0.05], [15_100_000, 0.06],
  [16_950_000, 0.07], [19_750_000, 0.08], [24_150_000, 0.09], [26_450_000, 0.1],
  [28_000_000, 0.11], [30_050_000, 0.12], [32_400_000, 0.13], [35_400_000, 0.14],
  [39_100_000, 0.15], [43_850_000, 0.16], [47_800_000, 0.17],
];

const terRate = (gross: number) =>
  TER_A.find(([limit]) => gross <= limit)?.[1] ?? 0.18;

const sum = (lines: readonly { amount: number }[]) =>
  lines.reduce((total, line) => total + line.amount, 0);

/** Gaji pokok mock: dasar golongan + selisih dari angka NIK. */
export function baseSalary(employee: Pick<Employee, "grade" | "employeeId">) {
  const digits = Number(employee.employeeId.replace(/\D/g, "")) || 0;
  return payrollGradeSalary[employee.grade] + (digits % 7) * 100_000;
}

/** Iuran BPJS pegawai dari gaji pokok setelah potongan absen. */
export function autoBpjs(base: number) {
  return {
    health: Math.round(Math.min(base, BPJS_HEALTH_CAP) * 0.01),
    // JHT 2% + JP 1%.
    employment: Math.round(base * 0.02 + Math.min(base, BPJS_PENSION_CAP) * 0.01),
  };
}

/** PPh 21 TER bulanan; bruto termasuk iuran BPJS Kesehatan 4% dan JKK+JKM 0,54% dari perusahaan. */
export function incomeTax(earnings: number) {
  const gross =
    earnings + Math.min(earnings, BPJS_HEALTH_CAP) * 0.04 + earnings * 0.0054;
  return Math.round(gross * terRate(gross));
}

/** Slip awal seorang pegawai saat penggajian diproses. */
export function buildSlip(employee: Employee, workDays: number): PayrollSlip {
  const basic = baseSalary(employee);
  const position = Math.round(
    basic * (employee.grade === "manager" ? 0.25 : 0.12),
  );
  const meal = payrollMealAllowancePerDay * workDays;
  const bpjs = autoBpjs(basic);
  return {
    employeeId: employee.id,
    employee: {
      code: employee.employeeId,
      name: employee.name,
      position: employee.position,
      grade: employee.grade,
      branch: employee.branch,
    },
    absentDays: 0,
    note: "",
    wages: [
      { label: "Basic salary", amount: basic },
      { label: "Position allowance", amount: position },
      { label: "Attendance allowance", amount: 0 },
    ],
    allowances: [
      { label: `Tunjangan Makan (${workDays} Hari)`, amount: meal },
      { label: "Other allowances", amount: 0 },
    ],
    bpjsHealth: { amount: bpjs.health, manual: false },
    bpjsEmployment: { amount: bpjs.employment, manual: false },
    incomeTax: incomeTax(basic + position + meal),
    deductions: [],
    adjusted: false,
  };
}

/** Potongan per hari tidak masuk: gaji pokok ÷ hari kerja. */
export const dailyDeduction = (slip: PayrollSlip, workDays: number) =>
  Math.round((slip.wages[0]?.amount ?? 0) / workDays);

export function slipTotals(
  slip: PayrollSlip,
  workDays: number,
): PayrollSlipTotals {
  const basic = slip.wages[0]?.amount ?? 0;
  const absenceDeduction = Math.min(
    basic,
    Math.round((basic / workDays) * slip.absentDays),
  );
  const bpjs = autoBpjs(basic - absenceDeduction);
  const bpjsHealth = slip.bpjsHealth.manual ? slip.bpjsHealth.amount : bpjs.health;
  const bpjsEmployment = slip.bpjsEmployment.manual
    ? slip.bpjsEmployment.amount
    : bpjs.employment;
  const earnings = sum(slip.wages) + sum(slip.allowances);
  const deductions =
    bpjsHealth +
    bpjsEmployment +
    slip.incomeTax +
    sum(slip.deductions) +
    absenceDeduction;
  return {
    earnings,
    absenceDeduction,
    bpjsHealth,
    bpjsEmployment,
    deductions,
    net: earnings - deductions,
  };
}

export const batchNet = (batch: Pick<PayrollBatch, "slips" | "workDays">) =>
  batch.slips.reduce(
    (total, slip) => total + slipTotals(slip, batch.workDays).net,
    0,
  );
