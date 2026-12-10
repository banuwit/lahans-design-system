import type { BadgeTone } from "@/components/status-badge";
import { BRAND_STATUSES } from "../schemas/brand.schema";

type Status = (typeof BRAND_STATUSES)[number];

export const statusLabels: Record<Status, string> = { active: "Active", inactive: "Inactive" };
export const statusTones: Record<Status, BadgeTone> = { active: "emerald", inactive: "rose" };
export const statusOptions = BRAND_STATUSES.map((value) => ({ value, label: statusLabels[value] }));
