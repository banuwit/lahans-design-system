import type { BadgeTone } from "@/components/status-badge";

export const CUSTOMER_BASE_PATH = "/customer";

export const CUSTOMER_STATUSES = ["active", "inactive"] as const;
export const CUSTOMER_REGIONS = [
  "Jawa Barat",
  "Jawa Tengah",
  "Jawa Timur",
  "Sumatera",
  "Kalimantan",
] as const;
export const CUSTOMER_BRANCHES = [
  "Cabang Bandung",
  "Cabang Garut",
  "Cabang Subang",
  "Cabang Tasik",
  "Cabang Wangon",
  "Cabang Wonosobo",
  "Dist. Jawa Timur",
  "Distributor",
] as const;

/** Salesman per kode; shortcut: daftar statis, ganti dengan data employee saat API ada. */
export const salesmanLabels = {
  "HQ-SLS-BRO-001": "Denny",
  "HQ-ASM-JTM-001": "ADI HARMONO",
  "BDG-SLS-GT-001": "Wawan Kurniawan",
  "BDG-SLS-GT-007": "Candra Irawan",
  "BDG-SLS-HRC-001": "Gita Rosita",
  "GRT-SLS-HRC-001": "Yopi Dana Wirya",
  "SBG-SLS-GT-001": "Mansyur",
  "TSK-SLS-GT-002": "Rudi Hartono",
  "WGN-SLS-GT-003": "Slamet Riyadi",
  "WNS-SLS-GT-004": "Watini",
} as const;
export const SALESMAN_CODES = Object.keys(salesmanLabels) as [
  keyof typeof salesmanLabels,
  ...(keyof typeof salesmanLabels)[],
];

type Status = (typeof CUSTOMER_STATUSES)[number];

export const statusLabels: Record<Status, string> = {
  active: "Active",
  inactive: "Inactive",
};

export const statusTones: Record<Status, BadgeTone> = {
  active: "emerald",
  inactive: "rose",
};

const plain = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export const statusOptions = CUSTOMER_STATUSES.map((value) => ({
  value,
  label: statusLabels[value],
}));
export const regionOptions = plain(CUSTOMER_REGIONS);
export const branchOptions = plain(CUSTOMER_BRANCHES);
export const salesmanOptions = SALESMAN_CODES.map((value) => ({
  value,
  label: salesmanLabels[value],
  description: value,
  keywords: [value],
})).sort((a, b) => a.label.localeCompare(b.label));
