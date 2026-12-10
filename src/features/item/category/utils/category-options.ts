import type { BadgeTone } from "@/components/status-badge";
import { CATEGORY_STATUSES } from "../schemas/category.schema";

type Status = (typeof CATEGORY_STATUSES)[number];

export const statusLabels: Record<Status, string> = { active: "Active", inactive: "Inactive" };
export const statusTones: Record<Status, BadgeTone> = { active: "emerald", inactive: "rose" };
export const statusOptions = CATEGORY_STATUSES.map((value) => ({ value, label: statusLabels[value] }));
