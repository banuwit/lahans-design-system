"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CrudDialog } from "./crud-dialog";
import { CrudInlinePanel } from "./crud-inline-panel";
import { CrudPage } from "./crud-page";
import { CrudSheet } from "./crud-sheet";
import { CrudList, type CrudColumn } from "./crud-list";
import type { CrudFormProps, CrudRecord } from "./crud-form";

type Panel<T> = { mode: "create" } | { mode: "view" | "edit"; record: T };
export function CrudResource<T extends CrudRecord>({
  title,
  heading,
  pattern,
  basePath,
  rows,
  ready,
  error,
  reload,
  columns,
  label,
  form,
  onSave,
  onDelete,
  pagination,
  summary,
  filterSlot,
  filtersActive,
  moreFilters,
  moreFiltersActive,
  searchPlaceholder,
  pinFirstColumn,
  pinActions = true,
  actionsInFirstColumn,
  defaultPageSize,
  pageSizeOptions,
  headerActions,
  galleryCard,
  embedded = false,
  rowActions,
  rowMenuItems,
  cardHeader,
}: {
  title: string;
  heading?: string;
  pattern: "page" | "dialog" | "sheet" | "inline";
  basePath?: string;
  rows: T[];
  ready: boolean;
  error: string;
  reload: () => void;
  columns: CrudColumn<T>[];
  label: (row: T) => string;
  form: (props: CrudFormProps<T>) => ReactNode;
  onSave: (record: T, isNew: boolean, expectedUpdatedAt?: string) => boolean;
  onDelete: (record: T) => boolean;
  /** Gaya pagination daftar; default "simple". */
  pagination?: "simple" | "advance";
  /** Konten di antara judul halaman dan card daftar, mis. deretan KPI. */
  summary?: ReactNode;
  /** Kontrol filter tambahan di toolbar daftar; lihat `CrudList`. */
  filterSlot?: ReactNode;
  filtersActive?: boolean;
  /** Filter lain yang bisa disembunyikan; lihat `CrudList`. */
  moreFilters?: ReactNode;
  moreFiltersActive?: number;
  /** Placeholder pencarian daftar; lihat `CrudList`. */
  searchPlaceholder?: string;
  /** Pin kolom No dan kolom pertama; lihat `CrudList`. */
  pinFirstColumn?: boolean;
  /** Pin kolom Actions di kanan (default true); lihat `CrudList`. */
  pinActions?: boolean;
  /** Tombol aksi di kolom pertama; lihat `CrudList`. */
  actionsInFirstColumn?: boolean;
  /** Jumlah baris awal per halaman; lihat `CrudList`. */
  defaultPageSize?: number;
  /** Pilihan jumlah baris; lihat `CrudList`. */
  pageSizeOptions?: number[];
  /** Tombol tambahan di header, di kiri tombol Add New (mis. dropdown Import/Export). */
  headerActions?: ReactNode;
  /** Card per baris untuk tab Gallery; lihat `CrudList`. */
  galleryCard?: (row: T, actions: ReactNode) => ReactNode;
  /**
   * Dipakai di dalam halaman lain (mis. satu tab): tanpa judul halaman, dan tombol
   * Add New + `headerActions` pindah ke toolbar card daftar. Tidak untuk pola `inline`.
   */
  embedded?: boolean;
  /**
   * Aksi baris: `"menu"` (dropdown ellipsis) atau `"buttons"` (deretan tombol View/Edit/Delete).
   * Default: menu untuk pola `page`/`dialog`, tombol untuk `sheet`/`inline`.
   */
  rowActions?: "menu" | "buttons";
  /** Item tambahan di dropdown aksi baris; lihat `CrudList`. */
  rowMenuItems?: (row: T) => ReactNode;
  /** Konten di dalam card daftar, di atas toolbar; lihat `CrudList.header`. */
  cardHeader?: ReactNode;
}) {
  const [panel, setPanel] = useState<Panel<T> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  // Panel tujuan bila konfirmasi buang perubahan dipicu tombol Add New (inline).
  const [nextPanel, setNextPanel] = useState<Panel<T> | null>(null);
  const [notice, setNotice] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!panel && pattern === "inline") returnFocus.current?.focus();
  }, [panel, pattern]);
  function open(next: Panel<T>) {
    if (dirty) return;
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : newButton.current;
    reload();
    setDirty(false);
    setPanel(next);
  }
  function dismiss() {
    setDirty(false);
    setPanel(null);
  }
  function close() {
    setNextPanel(null);
    if (dirty) setDiscard(true);
    else dismiss();
  }
  const panelTitle = `${panel?.mode === "create" ? "Add" : panel?.mode === "edit" ? "Edit" : "View"} ${title.toLowerCase()}`;
  const panelDescription =
    panel?.mode === "view"
      ? "Full details of the selected record."
      : "Fill in the details below. Fields marked * are required.";
  const content =
    panel?.mode === "view" ? (
      <div className="flex flex-col gap-4">
        <dl className="grid gap-4">
          {columns.map((column) => (
            <div key={column.key} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{column.label}</dt>
              <dd className="break-words text-sm">
                {column.render
                  ? column.render(panel.record)
                  : String(column.value(panel.record))}
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs text-muted-foreground">Last updated</dt>
            <dd className="text-sm">
              {new Date(panel.record.updatedAt).toLocaleString("en-GB")}
            </dd>
          </div>
        </dl>
        <Button
          className={
            pattern === "inline"
              ? "min-h-11 touch-manipulation md:min-h-8"
              : undefined
          }
          onClick={() => setPanel({ mode: "edit", record: panel.record })}
        >
          Edit {title.toLowerCase()}
        </Button>
      </div>
    ) : panel ? (
      form({
        layout:
          pattern === "inline"
            ? "panel"
            : pattern === "sheet"
              ? "sheet"
              : pattern === "dialog"
                ? "dialog"
                : "default",
        heading: panelTitle,
        record: panel.mode === "edit" ? panel.record : undefined,
        onSave: (record, original) => {
          if (!onSave(record, panel.mode === "create", original?.updatedAt))
            return false;
          setNotice(`${title} “${label(record)}” saved.`);
          dismiss();
          return true;
        },
        onCancel: close,
        onDirty: () => setDirty(true),
        error,
      })
    ) : null;
  // Label spesifik ("Add employee"); di ponsel hanya ikon agar tetap sebaris dengan judul.
  const addLabel = (
    <span className={embedded ? undefined : "max-sm:sr-only"}>
      Add {title.toLowerCase()}
    </span>
  );
  const addActions = (
    <>
      {headerActions}
      {pattern === "page" ? (
        <Button
          nativeButton={false}
          render={<Link href={`${basePath}/new`} />}
        >
          <PlusIcon data-icon="inline-start" />
          {addLabel}
        </Button>
      ) : (
        <Button
          ref={newButton}
          disabled={pattern !== "inline" && !!panel}
          onClick={() => {
            if (pattern === "inline" && dirty) {
              setNextPanel({ mode: "create" });
              setDiscard(true);
            } else if (panel?.mode !== "create") {
              open({ mode: "create" });
            }
          }}
        >
          <PlusIcon data-icon="inline-start" />
          {addLabel}
        </Button>
      )}
    </>
  );
  const body = (
    <>
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            {error}
            <Button variant="outline" size="sm" onClick={reload}>
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <p
        role="status"
        className={notice ? "text-sm text-primary-text" : "sr-only"}
      >
        {notice}
      </p>
      {summary}
      <CrudList
        title={title}
        rows={ready ? rows : []}
        columns={columns}
        loading={!ready && !error}
        label={label}
        basePath={basePath}
        pinActions={pinActions}
        actionsMenu={
          rowActions
            ? rowActions === "menu"
            : pattern === "page" || pattern === "dialog"
        }
        pagination={pagination}
        filterSlot={filterSlot}
        filtersActive={filtersActive}
        moreFilters={moreFilters}
        moreFiltersActive={moreFiltersActive}
        searchPlaceholder={searchPlaceholder}
        pinFirstColumn={pinFirstColumn}
        actionsInFirstColumn={actionsInFirstColumn}
        defaultPageSize={defaultPageSize}
        pageSizeOptions={pageSizeOptions}
        galleryCard={galleryCard}
        toolbarActions={embedded ? addActions : undefined}
        rowMenuItems={rowMenuItems}
        header={cardHeader}
        onView={(row) => open({ mode: "view", record: row })}
        onEdit={(row) => open({ mode: "edit", record: row })}
        onDelete={(row) => {
          reload();
          setPendingDelete(row);
        }}
      />
      {pattern === "dialog" && (
        <CrudDialog
          open={!!panel}
          onOpenChange={(open) => {
            if (!open) close();
          }}
          title={panelTitle}
          description={panelDescription}
          finalFocus={returnFocus}
          // Form menjaga footer tetap terlihat; detail bergulir sebagai satu body.
          fixedFrame={panel?.mode !== "view"}
        >
          <div
            className={
              panel?.mode === "view"
                ? undefined
                : "flex min-h-0 flex-1 flex-col"
            }
            key={
              panel?.mode +
              (panel && "record" in panel ? panel.record.id : "new")
            }
          >
            {content}
          </div>
        </CrudDialog>
      )}
      {pattern === "sheet" && (
        <CrudSheet
          open={!!panel}
          onOpenChange={(open) => {
            if (!open) close();
          }}
          title={panelTitle}
          description={panelDescription}
          finalFocus={returnFocus}
        >
          <div
            className={
              panel?.mode === "view"
                ? "overflow-y-auto p-6"
                : "flex min-h-0 flex-1 flex-col"
            }
            key={
              panel?.mode +
              (panel && "record" in panel ? panel.record.id : "new")
            }
          >
            {content}
          </div>
        </CrudSheet>
      )}
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent finalFocus={newButton}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {title.toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{pendingDelete ? label(pendingDelete) : ""}” will be removed from
              this browser. Records still in use can’t be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (pendingDelete && onDelete(pendingDelete)) {
                  setNotice(`${title} deleted.`);
                  setPendingDelete(null);
                }
              }}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Unsaved changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                setDiscard(false);
                dismiss();
                if (nextPanel) {
                  setPanel(nextPanel);
                  setNextPanel(null);
                }
              }}
            >
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
  if (embedded) return <div className="flex min-w-0 flex-1 flex-col gap-4">{body}</div>;
  return (
    <CrudPage
      title={heading ?? title}
      sidePanel={
        pattern === "inline" && panel ? (
          <CrudInlinePanel
            title={panelTitle}
            actions={
              panel.mode === "view" ? (
                <Button variant="outline" onClick={close}>
                  Cancel
                </Button>
              ) : undefined
            }
          >
            <div
              className={
                panel.mode === "view" ? "p-4" : "h-full min-h-0"
              }
              key={panel.mode + ("record" in panel ? panel.record.id : "new")}
            >
              {content}
            </div>
          </CrudInlinePanel>
        ) : undefined
      }
      actions={addActions}
    >
      {body}
    </CrudPage>
  );
}
