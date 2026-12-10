import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import type { CustomerCategory } from "../types/category";
import { statusLabels, statusTones } from "../utils/category-options";

/** `customerCount`: jumlah customer per id category. */
export function createCustomerCategoryColumns(customerCount: (id: string) => number): CrudColumn<CustomerCategory>[] {
  return [
    {
      // Nama + kode digabung agar pencarian (kolom pertama) menemukan keduanya.
      key: "name",
      label: "Name",
      value: (row) => `${row.name} ${row.code}`,
      width: 200,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold">{row.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{row.code}</p>
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      value: (row) => row.description,
      width: 280,
      render: (row) =>
        row.description || <span className="text-muted-foreground">—</span>,
    },
    {
      key: "customers",
      label: "Customers",
      value: (row) => customerCount(row.id),
      width: 80,
      render: (row) => <span className="tabular-nums">{customerCount(row.id)}</span>,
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
