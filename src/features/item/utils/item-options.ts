import type { BadgeTone } from "@/components/status-badge";

export const ITEM_BASE_PATH = "/item";

export const ITEM_STATUSES = ["active", "inactive"] as const;
export const ITEM_UNITS = ["BOX", "BTL", "DUS", "KLG", "PAK", "PCS", "RENCENG", "ROLL"] as const;

type Status = (typeof ITEM_STATUSES)[number];

export const statusLabels: Record<Status, string> = {
  active: "Active",
  inactive: "Inactive",
};

export const statusTones: Record<Status, BadgeTone> = {
  active: "emerald",
  inactive: "rose",
};

const plain = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export const statusOptions = ITEM_STATUSES.map((value) => ({ value, label: statusLabels[value] }));
export const unitOptions = plain(ITEM_UNITS);

