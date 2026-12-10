import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import type { CustomerRefs } from "../hooks/use-customer-refs";
import type { Customer } from "../types/customer";
import { formatAmount } from "../utils/customer-format";
import {
  statusLabels,
  statusTones,
} from "../utils/customer-options";

export function createCustomerColumns({
  typeName,
  categoryName,
}: Pick<CustomerRefs, "typeName" | "categoryName">): CrudColumn<Customer>[] {
  return [
    {
      // Nama + kode digabung agar pencarian (kolom pertama) menemukan keduanya.
      key: "name",
      label: "Name",
      value: (row) => `${row.name} ${row.code}`,
      width: 240,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold">{row.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{row.code}</p>
        </div>
      ),
    },
    { key: "type", label: "Type", value: (row) => typeName(row.type), width: 140 },
    { key: "category", label: "Category", value: (row) => categoryName(row.category), width: 130 },
    {
      key: "branch",
      label: "Branch",
      value: (row) => row.branch,
      width: 200,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate">{row.branch}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.city}, {row.region}
          </p>
        </div>
      ),
    },
    {
      key: "limitAmount",
      label: "Limit amount",
      value: (row) => row.limitAmount,
      width: 140,
      render: (row) =>
        row.limitAmount > 0 ? (
          <span className="tabular-nums">{formatAmount(row.limitAmount)}</span>
        ) : (
          <span className="text-muted-foreground">No limit</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      value: (row) => statusLabels[row.status],
      width: 110,
      render: (row) => (
        <StatusBadge tone={statusTones[row.status]}>{statusLabels[row.status]}</StatusBadge>
      ),
    },
  ];
}
