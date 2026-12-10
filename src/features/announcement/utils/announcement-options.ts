import type { BadgeTone } from "@/components/status-badge";
import {
  EMPLOYEE_BRANCHES,
  EMPLOYEE_DIVISIONS,
  EMPLOYEE_GRADES,
  branchLabels,
  divisionLabels,
  gradeLabels,
} from "@/features/employee/utils/employee-options";

export const ANNOUNCEMENT_BASE_PATH = "/announcements";

/** Status diturunkan dari draf + tanggal terbit/berakhir, tidak disimpan. */
export const ANNOUNCEMENT_STATUSES = [
  "draft",
  "scheduled",
  "active",
  "expired",
] as const;
/** Target penerima; penerima akhir = gabungan semua target. */
export const ANNOUNCEMENT_TARGET_KINDS = [
  "all",
  "branch",
  "division",
  "grade",
] as const;
export const ANNOUNCEMENT_DELIVERIES = ["default", "inbox", "inbox-push"] as const;

export type AnnouncementStatus = (typeof ANNOUNCEMENT_STATUSES)[number];
export type AnnouncementTargetKind = (typeof ANNOUNCEMENT_TARGET_KINDS)[number];

export const statusLabels: Record<AnnouncementStatus, string> = {
  active: "Active",
  scheduled: "Scheduled",
  draft: "Draft",
  expired: "Expired",
};

export const statusTones: Record<AnnouncementStatus, BadgeTone> = {
  active: "emerald",
  scheduled: "blue",
  draft: "slate",
  expired: "orange",
};

export const targetKindLabels: Record<AnnouncementTargetKind, string> = {
  all: "All employees",
  branch: "Branch",
  division: "Division",
  grade: "Grade",
};

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Pilihan nilai untuk tiap jenis target (kecuali `all`). */
export const targetValueOptions = {
  branch: toOptions(branchLabels),
  division: toOptions(divisionLabels),
  grade: toOptions(gradeLabels),
} as const;

export const targetKindOptions = ANNOUNCEMENT_TARGET_KINDS.map((value) => ({
  value,
  label: targetKindLabels[value],
}));

export const deliveryLabels: Record<
  (typeof ANNOUNCEMENT_DELIVERIES)[number],
  string
> = {
  default: "Announcement default",
  inbox: "Inbox only",
  "inbox-push": "Inbox + push",
};

export const deliveryOptions = ANNOUNCEMENT_DELIVERIES.map((value) => ({
  value,
  label: deliveryLabels[value],
}));

const valueLabels: Record<string, string> = {
  ...branchLabels,
  ...divisionLabels,
  ...gradeLabels,
};

export function targetLabel(target: { kind: AnnouncementTargetKind; value: string }) {
  return target.kind === "all"
    ? targetKindLabels.all
    : `${targetKindLabels[target.kind]}: ${valueLabels[target.value] ?? target.value}`;
}

export const TARGET_VALUES = {
  branch: EMPLOYEE_BRANCHES,
  division: EMPLOYEE_DIVISIONS,
  grade: EMPLOYEE_GRADES,
} as const;
