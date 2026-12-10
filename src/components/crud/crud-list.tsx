"use client";

import { createContext, use, useMemo, type ReactNode } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { useIsMobile } from "@/hooks/use-mobile";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderSort } from "@/components/data-grid/data-grid-header-sort";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type CrudColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number | boolean;
  render?: (row: T) => ReactNode;
  width?: number;
};

type CrudListActions = {
  label: (row: { id: string }) => string;
  basePath?: string;
  actionsMenu: boolean;
  onView: (row: { id: string }) => void;
  onEdit: (row: { id: string }) => void;
  onDelete: (row: { id: string }) => void;
};

// Aksi baris lewat context agar definisi kolom tetap stabil antar-render.
const CrudListActionsContext = createContext<CrudListActions | null>(null);

function CrudRowActions({ row }: { row: { id: string } }) {
  const actions = use(CrudListActionsContext);
  if (!actions) return null;
  const { label, basePath, actionsMenu, onView, onEdit, onDelete } = actions;
  if (actionsMenu) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${label(row)}`}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            {basePath ? (
              <>
                <DropdownMenuItem
                  render={<Link href={`${basePath}/${row.id}`} />}
                >
                  <EyeIcon />
                  View
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={<Link href={`${basePath}/${row.id}/edit`} />}
                >
                  <PencilIcon />
                  Edit
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem onClick={() => onView(row)}>
                  <EyeIcon />
                  View
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(row)}>
                  <PencilIcon />
                  Edit
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(row)}>
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  return (
    <div className="flex gap-1">
      {basePath ? (
        <>
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}`} />}
            aria-label={`View ${label(row)}`}
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}/edit`} />}
            aria-label={`Edit ${label(row)}`}
          >
            <PencilIcon />
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onView(row)}
            aria-label={`View ${label(row)}`}
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(row)}
            aria-label={`Edit ${label(row)}`}
          >
            <PencilIcon />
          </Button>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(row)}
        aria-label={`Delete ${label(row)}`}
      >
        <Trash2Icon />
      </Button>
    </div>
  );
}

export function CrudList<T extends { id: string }>({
  title,
  rows,
  columns,
  loading,
  label,
  onView,
  onEdit,
  onDelete,
  basePath,
  pinActions = false,
  actionsMenu = false,
  pagination = "simple",
  filterSlot,
  filtersActive = false,
  moreFilters,
  moreFiltersActive = 0,
  searchPlaceholder,
  pinFirstColumn = false,
  actionsInFirstColumn = false,
  defaultPageSize,
  pageSizeOptions,
}: {
  title: string;
  rows: T[];
  columns: CrudColumn<T>[];
  loading: boolean;
  label: (row: T) => string;
  onView: (row: T) => void;
  onEdit: (row: T) => void;
  onDelete: (row: T) => void;
  basePath?: string;
  /** Pin kolom Aksi di kanan, berguna saat daftar menyempit oleh panel inline. */
  pinActions?: boolean;
  /** Aksi baris dalam dropdown ikon ellipsis, bukan deretan tombol. */
  actionsMenu?: boolean;
  /** "advance": info halaman, pilihan jumlah baris, tombol first/prev/next/last. */
  pagination?: "simple" | "advance";
  /** Kontrol filter lain (mis. `DateRangeFilter`) yang menyaring `rows` sendiri. */
  filterSlot?: ReactNode;
  /** True bila filter di `filterSlot`/`moreFilters` aktif, agar daftar kosong dianggap hasil filter. */
  filtersActive?: boolean;
  /** Filter lain di baris tersendiri di bawah toolbar, dibuka/ditutup tombol ikon filter di kiri pencarian. */
  moreFilters?: ReactNode;
  /** Jumlah filter aktif di `moreFilters` (badge di tombol ikon filter). */
  moreFiltersActive?: number;
  /** Placeholder pencarian; default `Search <label kolom pertama>...`. */
  searchPlaceholder?: string;
  /** Pin kolom No dan kolom pertama di kiri agar tetap terlihat saat scroll horizontal. */
  pinFirstColumn?: boolean;
  /** Tombol aksi di sisi kanan kolom pertama, menggantikan kolom Actions. */
  actionsInFirstColumn?: boolean;
  /** Jumlah baris awal per halaman; default `PAGE_SIZE` grid (20). */
  defaultPageSize?: number;
  /** Pilihan jumlah baris di pagination advance; default `PAGE_SIZE_OPTIONS` grid. */
  pageSizeOptions?: number[];
}) {
  const gridColumns = useMemo<ColumnDef<DataGridFeatures, T>[]>(
    () => [
      {
        id: "no",
        header: () => <DataGridHeader title="No" />,
        enableSorting: false,
        enableHiding: false,
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.store.state.pagination;
          const position = table
            .getRowModel()
            .rows.findIndex((item) => item.id === row.id);
          return (
            <span className="tabular-nums">
              {pageIndex * pageSize + position + 1}
            </span>
          );
        },
      },
      ...columns.map((config, index): ColumnDef<DataGridFeatures, T> => ({
        id: config.key,
        accessorFn: (row) => config.value(row),
        header: ({ column }) => (
          <DataGridHeaderSort column={column} title={config.label} />
        ),
        cell: ({ row }) => {
          const content = (
            <div
              className="max-w-72 truncate"
              style={config.width ? { minWidth: config.width } : undefined}
              title={String(config.value(row.original))}
            >
              {config.render
                ? config.render(row.original)
                : String(config.value(row.original))}
            </div>
          );
          if (!(actionsInFirstColumn && index === 0)) return content;
          return (
            <div className="flex items-center justify-between gap-2">
              {content}
              {/* -me-2 membatalkan padding sel agar tombol menempel ke border kanan. */}
              <div className="-me-2 shrink-0">
                <CrudRowActions row={row.original} />
              </div>
            </div>
          );
        },
      })),
      ...(actionsInFirstColumn
        ? []
        : [
            {
              id: "actions",
              header: () => <DataGridHeader title="Actions" />,
              enableSorting: false,
              enableHiding: false,
              cell: ({ row }) => <CrudRowActions row={row.original} />,
            } satisfies ColumnDef<DataGridFeatures, T>,
          ]),
    ],
    [columns, actionsInFirstColumn],
  );
  const searchColumn = columns[0];
  // Di layar mobile kolom pin memakan hampir seluruh lebar, jadi pin hanya di desktop.
  const isMobile = useIsMobile();
  const pinStart = pinFirstColumn && !isMobile && searchColumn;
  const actions = {
    basePath,
    actionsMenu,
    label,
    onView,
    onEdit,
    onDelete,
  } as CrudListActions;

  return (
    <section aria-label={`${title} list`} className="min-w-0">
      <Card>
        <CardContent className="min-w-0">
          <CrudListActionsContext value={actions}>
            <DataGridClient
              // Pinning hanya dibaca saat mount: remount saat breakpoint berganti.
              key={pinStart ? "pinned" : "unpinned"}
              columns={gridColumns}
              data={rows}
              getRowId={(row) => row.id}
              toolbar={
                searchColumn
                  ? {
                      searches: [
                        {
                          key: searchColumn.key,
                          placeholder:
                            searchPlaceholder ??
                            `Search ${searchColumn.label.toLowerCase()}...`,
                        },
                      ],
                    }
                  : undefined
              }
              filterSlot={filterSlot}
              moreFilterSlot={moreFilters}
              moreFilterSlotActive={moreFiltersActive}
              loading={loading}
              pagination={pagination}
              defaultPageSize={defaultPageSize}
              pageSizeOptions={pageSizeOptions}
              showVisibilityToggle={false}
              showHeaderVisibilityToggle={false}
              defaultColumnPinning={{
                start: pinStart ? ["no", searchColumn.key] : [],
                end: pinActions && !actionsInFirstColumn ? ["actions"] : [],
              }}
              emptyTitle={
                filtersActive
                  ? `No ${title.toLowerCase()} found`
                  : `No ${title.toLowerCase()} yet`
              }
              emptyDescription={
                filtersActive
                  ? "Try changing or clearing the filters."
                  : "Add your first record."
              }
              emptyFilteredTitle={`No ${title.toLowerCase()} found`}
              emptyFilteredDescription="Try another keyword or change the filters."
            />
          </CrudListActionsContext>
        </CardContent>
      </Card>
    </section>
  );
}
