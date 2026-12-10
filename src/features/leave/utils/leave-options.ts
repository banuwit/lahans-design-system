import type { BadgeTone } from "@/components/status-badge";

export const LEAVE_TYPES = [
  "annual",
  "sick",
  "personal",
  "maternity",
  "unpaid",
] as const;
export const LEAVE_STATUSES = ["pending", "approved", "rejected"] as const;

export type LeaveType = (typeof LEAVE_TYPES)[number];
export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

export const typeLabels: Record<LeaveType, string> = {
  annual: "Annual leave",
  sick: "Sick leave",
  personal: "Personal leave",
  maternity: "Maternity leave",
  unpaid: "Unpaid leave",
};

export const statusLabels: Record<LeaveStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const statusTones: Record<LeaveStatus, BadgeTone> = {
  pending: "amber",
  approved: "emerald",
  rejected: "rose",
};

/** Warna latar bar di kalender menurut status (selaras dengan `statusTones`). */
export const statusColors: Record<LeaveStatus, string> = {
  pending: "var(--color-amber-500)",
  approved: "var(--color-emerald-500)",
  rejected: "var(--color-rose-500)",
};

/** Kotak legenda status di kalender (kelas utuh agar Tailwind menyimpannya). */
export const statusSwatchClasses: Record<LeaveStatus, string> = {
  pending: "bg-amber-500/25 ring-amber-500/40",
  approved: "bg-emerald-500/25 ring-emerald-500/40",
  rejected: "bg-rose-500/25 ring-rose-500/40",
};

/** Warna titik per jenis cuti di kalender (variabel warna Tailwind). */
export const typeColors: Record<LeaveType, string> = {
  annual: "var(--color-sky-500)",
  sick: "var(--color-rose-500)",
  personal: "var(--color-violet-500)",
  maternity: "var(--color-pink-500)",
  unpaid: "var(--color-zinc-500)",
};

/** Titik warna jenis cuti di tabel dan legenda (kelas utuh agar Tailwind menyimpannya). */
export const typeDotClasses: Record<LeaveType, string> = {
  annual: "bg-sky-500",
  sick: "bg-rose-500",
  personal: "bg-violet-500",
  maternity: "bg-pink-500",
  unpaid: "bg-zinc-500",
};

export const typeOptions = LEAVE_TYPES.map((value) => ({
  value,
  label: typeLabels[value],
  dotClassName: typeDotClasses[value],
}));
