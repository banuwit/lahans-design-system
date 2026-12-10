import type { CrudColumn } from "@/components/crud/crud-list";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import type { ItemRefs } from "../hooks/use-item-refs";
import type { Item } from "../types/item";
import { formatNumber, stockLabels, stockOf, stockTextClasses } from "../utils/item-format";
import { statusLabels, statusTones } from "../utils/item-options";

export function createItemColumns({
  brandName,
  categoryName,
}: Pick<ItemRefs, "brandName" | "categoryName">): CrudColumn<Item>[] {
  return [
    {
      // Nama + kode digabung agar pencarian (kolom pertama) menemukan keduanya.
      key: "name",
      label: "Name",
      value: (row) => `${row.name} ${row.code}`,
      width: 260,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold">{row.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{row.code}</p>
        </div>
      ),
    },
    { key: "category", label: "Category", value: (row) => categoryName(row.category), width: 140 },
    { key: "brand", label: "Brand", value: (row) => brandName(row.brand), width: 130 },
    {
      key: "unit",
      label: "Unit",
      value: (row) => row.unit,
      width: 100,
      render: (row) => <span className="font-mono text-xs">{row.unit}</span>,
    },
    {
      key: "price",
      label: "Price (IDR)",
      value: (row) => row.price,
      width: 130,
      render: (row) => <span className="tabular-nums">{formatNumber(row.price)}</span>,
    },
    {
      key: "stock",
      label: "Stock",
      value: (row) => row.stock,
      width: 130,
      render: (row) => {
        const stock = stockOf(row);
        return (
          <div>
            <p className="tabular-nums">
              {formatNumber(row.stock)}
              <span className="text-xs text-muted-foreground"> / min {formatNumber(row.minStock)}</span>
            </p>
            <p className={cn("text-xs font-medium whitespace-nowrap", stockTextClasses[stock])}>
              {stockLabels[stock]}
            </p>
          </div>
        );
      },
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
