import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import type { Category } from "../types/category";
import { statusLabels, statusTones } from "../utils/category-options";

/** `itemCount`: jumlah item per id category. */
export function createCategoryColumns(itemCount: (id: string) => number): CrudColumn<Category>[] {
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
      key: "items",
      label: "Items",
      value: (row) => itemCount(row.id),
      width: 80,
      render: (row) => <span className="tabular-nums">{itemCount(row.id)}</span>,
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
