"use client";

import { useMemo, useRef, useState } from "react";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";
import { CalendarRangeIcon, PlusIcon, TableIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { CrudDialog } from "@/components/crud/crud-dialog";
import { CrudSheet } from "@/components/crud/crud-sheet";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToday } from "@/hooks/use-today";
import { useLeaves } from "../hooks/use-leaves";
import type { LeaveRow } from "../types/leave";
import {
  emptyLeaveFilters,
  filterLeaves,
  hasLeaveFilters,
  type LeaveFilters,
} from "../utils/leave-filter";
import {
  LeaveRowActionContext,
  leaveColumns,
  type LeaveRowAction,
} from "./leave-columns";
import { LeaveCalendar } from "./leave-calendar";
import { LeaveDetail } from "./leave-detail";
import { LeaveForm } from "./leave-form";
import { LeaveSummary } from "./leave-summary";
import { LeaveToolbar } from "./leave-toolbar";

type LeaveView = "table" | "calendar";
type Panel =
  | { mode: "create" }
  | { mode: "edit"; id: string }
  | { mode: "view"; id: string; focus?: "reject" };

const panelText: Record<Panel["mode"], { title: string; description: string }> =
  {
    create: {
      title: "New leave request",
      description: "Fill in the details below. Fields marked * are required.",
    },
    edit: {
      title: "Edit leave request",
      description:
        "Only pending requests can be edited. Fields marked * are required.",
    },
    view: {
      title: "Leave request",
      description: "Review the request, then approve or reject it.",
    },
  };

export function LeavePage() {
  const today = useToday();
  const { rows, employees, ready, error, clearError, reload, commit } =
    useLeaves();

  const [filters, setFilters] = useState<LeaveFilters>(emptyLeaveFilters);
  const filtered = hasLeaveFilters(filters);
  const visible = useMemo(() => filterLeaves(rows, filters), [rows, filters]);
  const [view, setView] = useState<LeaveView>("table");

  const [panel, setPanel] = useState<Panel | null>(null);
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<LeaveRow | null>(null);
  const [notice, setNotice] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const newButton = useRef<HTMLButtonElement>(null);

  const current =
    panel && panel.mode !== "create"
      ? rows.find((row) => row.id === panel.id)
      : undefined;

  const employeeOptions = useMemo(
    () =>
      employees
        .filter((employee) => employee.status === "active")
        .sort((left, right) => left.name.localeCompare(right.name))
        .map((employee) => ({
          value: employee.id,
          label: employee.name,
          description: `${employee.employeeId} · ${employee.position}`,
        })),
    [employees],
  );

  function open(next: Panel) {
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : newButton.current;
    clearError();
    setDirty(false);
    setPanel(next);
  }

  function dismiss() {
    setDirty(false);
    setPanel(null);
  }

  function close() {
    if (dirty) setDiscard(true);
    else dismiss();
  }

  function review(
    row: LeaveRow,
    decision: "approved" | "rejected",
    note: string,
  ) {
    const ok = commit({
      type: "review",
      id: row.id,
      decision,
      note,
      expectedUpdatedAt: row.updatedAt,
    });
    if (ok) {
      setNotice(
        `${row.employee.name}’s leave ${decision === "approved" ? "approved" : "rejected"}.`,
      );
      if (panel?.mode === "view") dismiss();
    }
    return ok;
  }

  const onAction = (action: LeaveRowAction, row: LeaveRow) => {
    if (action === "view") open({ mode: "view", id: row.id });
    if (action === "reject")
      open({ mode: "view", id: row.id, focus: "reject" });
    if (action === "edit") open({ mode: "edit", id: row.id });
    if (action === "approve") review(row, "approved", "");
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

  const text = panel ? panelText[panel.mode] : panelText.view;
  const viewing = panel?.mode === "view" ? panel : null;
  const editing = panel && panel.mode !== "view" ? panel : null;

  return (
    <AppBody>
      <PageHeading title="Leave" currentPage="Leave">
        <Button
          ref={newButton}
          disabled={!!panel}
          onClick={() => open({ mode: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          <span className="max-sm:sr-only">Add leave request</span>
        </Button>
      </PageHeading>

      {error && !panel && !pendingDelete && (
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

      <LeaveSummary rows={rows} ready={ready} today={today} />

      <Card className="min-w-0 flex-1">
        <CardContent className="min-w-0 flex-1">
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as LeaveView)}
            className="min-w-0 flex-1 gap-4"
          >
            <LeaveToolbar
              rows={rows}
              ready={ready}
              value={filters}
              onValueChange={setFilters}
              end={
                <TabsList aria-label="Leave view">
                  <TabsTrigger value="table" className="px-3">
                    <TableIcon /> Table
                  </TabsTrigger>
                  <TabsTrigger value="calendar" className="px-3">
                    <CalendarRangeIcon /> Calendar
                  </TabsTrigger>
                </TabsList>
              }
            />

            {/* Tabel tetap terpasang agar halaman dan urutan kolomnya tidak hilang. */}
            <TabsContent value="table" keepMounted className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
              <LeaveRowActionContext value={onAction}>
                <DataGridClient
                  fillHeight
                  columns={leaveColumns}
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
                  emptyTitle={
                    !ready
                      ? "Loading leave requests…"
                      : filtered
                        ? "No leave request found"
                        : "No leave request yet"
                  }
                  emptyDescription={
                    filtered
                      ? "Try another keyword or change the filters."
                      : undefined
                  }
                />
              </LeaveRowActionContext>
            </TabsContent>

            <TabsContent value="calendar" className="min-w-0">
              {ready && today ? (
                <LeaveCalendar
                  rows={visible}
                  today={today}
                  onOpen={(row) => open({ mode: "view", id: row.id })}
                />
              ) : (
                <Skeleton className="h-[28rem] w-full rounded-lg" />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <CrudDialog
        fixedFrame
        open={!!viewing}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        title={text.title}
        description={text.description}
        finalFocus={returnFocus}
      >
        {viewing && current && (
          <LeaveDetail
            key={viewing.id}
            row={current}
            error={pendingDelete ? "" : error}
            initialFocus={viewing.focus}
            onApprove={(note) => review(current, "approved", note)}
            onReject={(note) => review(current, "rejected", note)}
            onEdit={() => open({ mode: "edit", id: current.id })}
            onDelete={() => onAction("delete", current)}
          />
        )}
      </CrudDialog>

      <CrudSheet
        open={!!editing}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        title={text.title}
        description={text.description}
        finalFocus={returnFocus}
      >
        <div
          className="flex min-h-0 flex-1 flex-col"
          key={
            editing
              ? editing.mode + ("id" in editing ? editing.id : "new")
              : "closed"
          }
        >
          {editing && (editing.mode === "create" || current) && (
            <LeaveForm
              layout="sheet"
              heading={text.title}
              record={editing.mode === "edit" ? current : undefined}
              employeeOptions={employeeOptions}
              error={error}
              onDirty={() => setDirty(true)}
              onCancel={close}
              onSave={(record, original) => {
                const ok = commit({
                  type: "save",
                  record,
                  isNew: editing.mode === "create",
                  expectedUpdatedAt: original?.updatedAt,
                });
                if (ok) {
                  setNotice(
                    editing.mode === "create"
                      ? "Leave request submitted."
                      : "Leave request updated.",
                  );
                  dismiss();
                }
                return ok;
              }}
            />
          )}
        </div>
      </CrudSheet>

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(next) => {
          if (!next) setPendingDelete(null);
        }}
      >
        <AlertDialogContent finalFocus={newButton}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete leave request?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `${pendingDelete.employee.name}’s request will be removed from this browser.`
                : ""}
              {pendingDelete?.status === "approved" &&
                " It’s already approved, so tell the employee their leave is cancelled."}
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
                  setNotice("Leave request deleted.");
                  setPendingDelete(null);
                  if (panel?.mode === "view") dismiss();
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
              }}
            >
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppBody>
  );
}
