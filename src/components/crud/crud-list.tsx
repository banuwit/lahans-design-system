"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  LayoutGridIcon,
  PencilIcon,
  TableIcon,
  Trash2Icon,
} from "lucide-react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderDropdown } from "@/components/data-grid/data-grid-header-dropdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Gallery: 12 card per halaman habis dibagi 3 dan 4 kolom, tanpa baris timpang. */
const GALLERY_PAGE_SIZE = 12;
const GALLERY_PAGE_SIZE_OPTIONS = [12, 24, 48, 96];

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
  menuItems?: (row: { id: string }) => ReactNode;
};

// Aksi baris lewat context agar definisi kolom tetap stabil antar-render.
const CrudListActionsContext = createContext<CrudListActions | null>(null);

export function CrudRowActions({ row }: { row: { id: string } }) {
  const actions = use(CrudListActionsContext);
  if (!actions) return null;
  const { label, basePath, actionsMenu, onView, onEdit, onDelete, menuItems } =
    actions;
  if (actionsMenu) {
    return (
      <div className="flex justify-end">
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
          {menuItems && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>{menuItems(row)}</DropdownMenuGroup>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(row)}>
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
    );
  }
  return (
    <div className="flex gap-1">
      {basePath ? (
        <>
          <Button
            variant="outline"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}`} />}
            aria-label={`View ${label(row)}`}
            title="View"
          >
            <EyeIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}/edit`} />}
            aria-label={`Edit ${label(row)}`}
            title="Edit"
          >
            <PencilIcon />
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onView(row)}
            aria-label={`View ${label(row)}`}
            title="View"
          >
            <EyeIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onEdit(row)}
            aria-label={`Edit ${label(row)}`}
            title="Edit"
          >
            <PencilIcon />
          </Button>
        </>
      )}
      <Button
        variant="destructive"
        size="icon"
        onClick={() => onDelete(row)}
        aria-label={`Delete ${label(row)}`}
        title="Delete"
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
  galleryCard,
  toolbarActions,
  rowMenuItems,
  header,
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
  /**
   * Menambah tab Table / Gallery. Menerima baris dan menu aksinya (`CrudRowActions`),
   * mengembalikan satu card. Gallery memakai toolbar, filter, dan pagination yang sama.
   */
  galleryCard?: (row: T, actions: ReactNode) => ReactNode;
  /** Tombol di kanan toolbar card (mis. Add New, Actions), setelah tab Table/Gallery. */
  toolbarActions?: ReactNode;
  /** Item tambahan di dropdown aksi baris (antara Edit dan Delete); hanya untuk `actionsMenu`. */
  rowMenuItems?: (row: T) => ReactNode;
  /** Bar di tepi atas card, di atas toolbar (mis. `TabsList` halaman bertab). */
  header?: ReactNode;
}) {
  const [view, setView] = useState<"table" | "gallery">("gallery");
  const gallery = !!galleryCard && view === "gallery";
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
          <DataGridHeaderDropdown column={column} title={config.label} />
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
  const pinStart = pinFirstColumn && searchColumn;
  const actions = {
    basePath,
    actionsMenu,
    label,
    onView,
    onEdit,
    onDelete,
    menuItems: rowMenuItems,
  } as CrudListActions;

  return (
    <section aria-label={`${title} list`} className="flex min-w-0 flex-1 flex-col">
      {/* Dengan `header`: bar di tepi atas card (garis bawah), seperti tab di halaman kursus. */}
      {/* Hairline = inset shadow, bukan border-b: garis aktif tab menjorok 1px dan dengan border-b memicu scrollbar vertikal. */}
      <Card className={cn("flex-1", header && "gap-0 py-0")}>
        {header && <div className="overflow-x-auto px-4 pt-2 pb-px shadow-[inset_0_-1px_0_var(--color-border)]">{header}</div>}
        <CardContent className={cn("min-w-0 flex-1", header && "py-(--card-spacing)")}>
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
              defaultPageSize={gallery ? GALLERY_PAGE_SIZE : defaultPageSize}
              pageSizeOptions={gallery ? GALLERY_PAGE_SIZE_OPTIONS : pageSizeOptions}
              actions={
                galleryCard || toolbarActions ? (
                  <>
                    {galleryCard && (
                      <Tabs
                        value={view}
                        onValueChange={(next) => setView(next as "table" | "gallery")}
                      >
                        <TabsList aria-label={`${title} view`}>
                          <TabsTrigger value="gallery" className="px-3">
                            <LayoutGridIcon /> Card
                          </TabsTrigger>
                          <TabsTrigger value="table" className="px-3">
                            <TableIcon /> Table
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>
                    )}
                    {toolbarActions}
                  </>
                ) : undefined
              }
              renderBody={
                gallery
                  ? (galleryRows) => (
                      <ul
                        aria-label={`${title} gallery`}
                        className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @3xl/main:grid-cols-3 @6xl/main:grid-cols-4"
                      >
                        {galleryRows.map((row) => (
                          <li key={row.id} className="min-w-0">
                            {galleryCard(row, <CrudRowActions row={row} />)}
                          </li>
                        ))}
                      </ul>
                    )
                  : undefined
              }
              // Kolom Actions selebar isinya: sisa lebar tabel dibagi ke kolom lain, jadi
              // tombol aksi tetap rapat ke tepi kanan di layar lebar.
              getHeaderProps={(columnId) =>
                columnId === "actions" ? { className: "w-px" } : {}
              }
              showVisibilityToggle={false}
              enableColumnOrdering
              enableColumnPinning
              fillHeight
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
