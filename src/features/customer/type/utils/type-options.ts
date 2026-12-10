import type { BadgeTone } from "@/components/status-badge";
import { CUSTOMER_TYPE_STATUSES } from "../schemas/type.schema";

type Status = (typeof CUSTOMER_TYPE_STATUSES)[number];

export const statusLabels: Record<Status, string> = { active: "Active", inactive: "Inactive" };
export const statusTones: Record<Status, BadgeTone> = { active: "emerald", inactive: "rose" };
export const statusOptions = CUSTOMER_TYPE_STATUSES.map((value) => ({ value, label: statusLabels[value] }));
