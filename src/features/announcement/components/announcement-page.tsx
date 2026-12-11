"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";
import { LayoutGridIcon, PlusIcon, TableIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { PageHeading } from "@/components/page-heading";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAnnouncements } from "../hooks/use-announcements";
import {
  ANNOUNCEMENT_BASE_PATH,
  statusLabels,
} from "../utils/announcement-options";
import type { AnnouncementRow } from "../types/announcement";
import {
  emptyAnnouncementFilters,
  filterAnnouncements,
  type AnnouncementFilters,
} from "../utils/announcement-filter";
import {
  AnnouncementRowActionContext,
  announcementColumns,
  type AnnouncementRowAction,
} from "./announcement-columns";
import { AnnouncementCards } from "./announcement-cards";
import { AnnouncementToolbar } from "./announcement-toolbar";

type AnnouncementView = "table" | "cards";

export function AnnouncementPage() {
  const { rows, today, ready, error, clearError, reload, commit } =
    useAnnouncements();
  const router = useRouter();

  const [filters, setFilters] = useState<AnnouncementFilters>(
    emptyAnnouncementFilters,
  );
  const [view, setView] = useState<AnnouncementView>("cards");
  const searching = !!filters.query.trim();
  const visible = useMemo(
    () => filterAnnouncements(rows, filters),
    [rows, filters],
  );
  const emptyTitle = !ready
    ? "Loading announcements…"
    : searching
      ? "No announcements found"
      : `No ${statusLabels[filters.status].toLowerCase()} announcements`;
  const emptyDescription = searching
    ? "Try another keyword or check another status."
    : undefined;

  const [pendingDelete, setPendingDelete] = useState<AnnouncementRow | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const newButton = useRef<HTMLButtonElement>(null);

  function togglePin(row: AnnouncementRow) {
    if (commit({ type: "pin", id: row.id, pinned: !row.pinned }))
      setNotice(
        row.pinned
          ? `“${row.title}” unpinned.`
          : `“${row.title}” pinned to top.`,
      );
  }

  const onAction = (action: AnnouncementRowAction, row: AnnouncementRow) => {
    if (action === "view")
      router.push(`${ANNOUNCEMENT_BASE_PATH}/${row.id}`);
    if (action === "edit")
      router.push(`${ANNOUNCEMENT_BASE_PATH}/${row.id}/edit`);
    if (action === "pin") togglePin(row);
    if (action === "delete") {
      clearError();
      setPendingDelete(row);
    }
  };

  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: [],
    end: [],
  });

  return (
    <AppBody>
      <PageHeading title="Announcements" currentPage="Announcements">
        <Button
          ref={newButton}
          nativeButton={false}
          render={<Link href={`${ANNOUNCEMENT_BASE_PATH}/new`} />}
        >
          <PlusIcon data-icon="inline-start" />
          <span className="max-sm:sr-only">Add announcement</span>
        </Button>
      </PageHeading>

      {error && !pendingDelete && (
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

      <Card className="min-w-0 flex-1">
        <CardContent className="min-w-0 flex-1">
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as AnnouncementView)}
            className="min-w-0 flex-1 gap-4"
          >
            <AnnouncementToolbar
              rows={rows}
              ready={ready}
              value={filters}
              onValueChange={setFilters}
              end={
                <TabsList aria-label="Announcement view">
                  <TabsTrigger value="cards" className="px-3">
                    <LayoutGridIcon /> Card
                  </TabsTrigger>
                  <TabsTrigger value="table" className="px-3">
                    <TableIcon /> Table
                  </TabsTrigger>
                </TabsList>
              }
            />

            <AnnouncementRowActionContext value={onAction}>
              {/* Tabel tetap terpasang agar halaman dan urutan kolomnya tidak hilang. */}
              <TabsContent value="table" keepMounted className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
                <DataGridClient
                  fillHeight
                  columns={announcementColumns}
                  data={ready ? visible : []}
                  getRowId={(row) => row.id}
                  columnState={{
                    visibility,
                    order,
                    pinning,
                    onVisibilityChange: setVisibility,
                    onOrderChange: setOrder,
                    onPinningChange: setPinning,
                  }}
                  getRowProps={(row) => ({
                    onClick: (event) => {
                      // Klik pada menu aksi tidak ikut membuka detail.
                      if (
                        (event.target as HTMLElement).closest(
                          "button, [role=menuitem]",
                        )
                      )
                        return;
                      onAction("view", row);
                    },
                    className: "cursor-pointer",
                  })}
                  pagination="advance"
                  defaultPageSize={10}
                  pageSizeOptions={[10, 25, 50, 100]}
                  showVisibilityToggle={false}
                  enableColumnOrdering
                  enableColumnPinning
                  showHeaderVisibilityToggle={false}
                  emptyTitle={emptyTitle}
                  emptyDescription={emptyDescription}
                />
              </TabsContent>

              <TabsContent value="cards" className="min-w-0">
                {!ready || !today ? (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[0, 1, 2].map((item) => (
                      <Skeleton key={item} className="h-72 rounded-xl" />
                    ))}
                  </div>
                ) : visible.length ? (
                  <AnnouncementCards
                    rows={visible}
                    today={today}
                    onOpen={(row) => onAction("view", row)}
                  />
                ) : (
                  <Empty className="border border-dashed">
                    <EmptyHeader>
                      <EmptyTitle>{emptyTitle}</EmptyTitle>
                      {emptyDescription && (
                        <EmptyDescription>{emptyDescription}</EmptyDescription>
                      )}
                    </EmptyHeader>
                  </Empty>
                )}
              </TabsContent>
            </AnnouncementRowActionContext>
          </Tabs>
        </CardContent>
      </Card>

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(next) => {
          if (!next) setPendingDelete(null);
        }}
      >
        <AlertDialogContent finalFocus={newButton}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete announcement?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `“${pendingDelete.title}” will be removed for all employees, along with its read history.`
                : ""}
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
                if (
                  pendingDelete &&
                  commit({ type: "delete", id: pendingDelete.id })
                ) {
                  setNotice("Announcement deleted.");
                  setPendingDelete(null);
                }
              }}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppBody>
  );
}
