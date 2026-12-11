"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Background,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useViewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
  ScanIcon,
  Undo2Icon,
  XIcon,
} from "lucide-react";

import { CrudPage } from "@/components/crud/crud-page";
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
import { Card } from "@/components/ui/card";

import { useOrgStructure } from "../hooks/use-org-structure";
import type {
  OrgPosition,
  PositionDraft,
} from "../types/organizational-structure";
import {
  addPosition,
  movePosition,
  newPositionId,
  removePosition,
  updatePosition,
} from "../utils/org-tree";
import {
  CARD_WIDTH,
  ORGANIZATIONAL_STRUCTURE_BASE_PATH,
  flattenPositions,
  layoutPositions,
  structureStats,
  type PlacedPosition,
} from "../utils/organizational-structure";
import {
  PositionActionsContext,
  PositionCard,
  ReportingLine,
  type PositionNode,
  type ReportingEdge,
} from "./org-chart-elements";
import { PositionFormPanel } from "./position-form";
import { PositionPanel } from "./position-panel";
import "./org-chart.css";

const nodeTypes = { position: PositionCard };
const edgeTypes = { reporting: ReportingLine };
const FIT_VIEW = { padding: 0.12, maxZoom: 1 };

type Company = { name: string; legalName: string; logo: string };

/** The inline panel slides in over 300ms (CrudPage); zoom once it settles. */
const PANEL_TRANSITION_MS = 340;
const NOTICE_MS = 8000;

type FormState =
  | { mode: "edit"; id: string }
  | { mode: "create"; parentId: string; staff: boolean };

type Drag = { id: string; dx: number; dy: number };

type Notice = { message: string; undo?: OrgPosition };

/** The dragged position and everything below it (items are in tree order). */
function subtreeIds(items: PlacedPosition[], id: string) {
  const ids = new Set([id]);
  for (const item of items) {
    if (item.parentId && ids.has(item.parentId)) ids.add(item.id);
  }
  return ids;
}

type DropAction =
  | { kind: "manager"; target: PlacedPosition }
  | {
      kind: "order";
      /** The sibling it goes in front of; none means last. */
      before?: PlacedPosition;
      /** Where the insertion bar is drawn. */
      marker: { id: string; side: "before" | "after" };
    };

/**
 * What dropping the dragged card here does, judged by the card's centre:
 * - on the middle of any card: that position becomes its manager;
 * - on the left or right quarter of a sibling, or on empty space in its own
 *   row: it is placed before or after that sibling.
 */
function dropActionOf(
  items: PlacedPosition[],
  moving: Set<string>,
  drag: Drag,
): DropAction | undefined {
  const dragged = items.find((item) => item.id === drag.id);
  if (!dragged?.parentId) return;
  const cx = dragged.x + drag.dx + CARD_WIDTH / 2;
  const cy = dragged.y + drag.dy + dragged.height / 2;
  const group = items.filter(
    (item) =>
      item.parentId === dragged.parentId &&
      Boolean(item.position.staff) === Boolean(dragged.position.staff),
  );
  const siblings = group
    .filter((item) => item.id !== dragged.id)
    .sort((a, b) => a.x - b.x);
  const over = items.find(
    (item) =>
      !moving.has(item.id) &&
      cx >= item.x &&
      cx <= item.x + CARD_WIDTH &&
      cy >= item.y &&
      cy <= item.y + item.height,
  );
  if (over) {
    const onEdge = Math.abs(cx - (over.x + CARD_WIDTH / 2)) > CARD_WIDTH / 4;
    if (!(onEdge && siblings.includes(over))) {
      return over.id === dragged.parentId
        ? undefined
        : { kind: "manager", target: over };
    }
  } else if (Math.abs(drag.dy) > dragged.height) {
    return;
  }
  if (!siblings.length) return;
  const before = siblings.find((item) => item.x + CARD_WIDTH / 2 > cx);
  // Already there: the sibling after it is the one it would go in front of.
  if (before?.id === group[group.indexOf(dragged) + 1]?.id) return;
  return {
    kind: "order",
    before,
    marker: before
      ? { id: before.id, side: "before" }
      : { id: siblings[siblings.length - 1].id, side: "after" },
  };
}

function Chart({
  company,
  slug,
  initialRoot,
}: {
  company: Company;
  slug: string;
  initialRoot: OrgPosition;
}) {
  const { root, ready, modified, error, save, reset } = useOrgStructure(
    slug,
    initialRoot,
  );
  const items = layoutPositions(flattenPositions(root));
  const stats = structureStats(root);
  const [selectedId, setSelectedId] = useState<string>();
  const [form, setForm] = useState<FormState>();
  const [drag, setDrag] = useState<Drag>();
  const [notice, setNotice] = useState<Notice>();
  const [pendingDeleteId, setPendingDeleteId] = useState<string>();
  const [confirmReset, setConfirmReset] = useState(false);
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { fitView, zoomIn, zoomOut } = useReactFlow<
    PositionNode,
    ReportingEdge
  >();
  const { zoom } = useViewport();

  useEffect(() => () => clearTimeout(focusTimer.current), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const byId = new Map(items.map((item) => [item.id, item]));
  const selected = selectedId ? byId.get(selectedId) : undefined;
  const manager = selected?.parentId ? byId.get(selected.parentId) : undefined;
  const reports = items.filter((item) => item.parentId === selectedId);
  const pendingDelete = pendingDeleteId ? byId.get(pendingDeleteId) : undefined;
  const moving = drag ? subtreeIds(items, drag.id) : undefined;
  const dropAction =
    drag && moving ? dropActionOf(items, moving, drag) : undefined;

  /** Zoom the chart in on a card once the panel beside it has settled. */
  function focus(id: string, delay: number) {
    clearTimeout(focusTimer.current);
    // Below md the panel replaces the chart, so there is nothing to zoom.
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    focusTimer.current = setTimeout(
      () => void fitView({ nodes: [{ id }], maxZoom: 1, duration: 400 }),
      delay,
    );
  }

  /** Show a position in the panel and zoom the chart in on its card. */
  function select(id: string) {
    const panelWasOpen = Boolean(selectedId || form);
    setSelectedId(id);
    setForm(undefined);
    focus(id, panelWasOpen ? 0 : PANEL_TRANSITION_MS);
  }

  function close() {
    clearTimeout(focusTimer.current);
    setSelectedId(undefined);
    setForm(undefined);
  }

  /** Save a new tree; the notice offers to undo it. */
  function apply(next: OrgPosition, message: string) {
    const before = root;
    if (!save(next)) return false;
    setNotice({ message, undo: before });
    return true;
  }

  function startCreate(parentId: string, staff = false) {
    setSelectedId(parentId);
    setForm({ mode: "create", parentId, staff });
  }

  function startEdit(id: string) {
    setSelectedId(id);
    setForm({ mode: "edit", id });
  }

  function submit(draft: PositionDraft) {
    if (!form) return;
    const fields = {
      title: draft.title,
      level: draft.level,
      staff: draft.staff || undefined,
      holders: draft.holders,
    };
    if (form.mode === "create") {
      const id = newPositionId();
      const parentId = draft.parentId ?? form.parentId;
      const next = addPosition(root, parentId, { id, ...fields });
      if (!apply(next, `Added “${draft.title}”.`)) return;
      setSelectedId(id);
      setForm(undefined);
      // The new card is laid out on the next render.
      focus(id, 80);
      return;
    }
    const current = byId.get(form.id);
    if (!current) return;
    let next = updatePosition(root, form.id, fields);
    if (draft.parentId && draft.parentId !== current.parentId) {
      next = movePosition(next, form.id, draft.parentId) ?? next;
    }
    if (!apply(next, `Saved “${draft.title}”.`)) return;
    setForm(undefined);
    focus(form.id, 80);
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const title = pendingDelete.position.title;
    if (!apply(removePosition(root, pendingDelete.id), `Deleted “${title}”.`)) {
      return;
    }
    setPendingDeleteId(undefined);
    if (selectedId === pendingDelete.id || form) close();
  }

  /** Apply what the drop means (see `dropActionOf`); otherwise it snaps back. */
  function drop(ended: Drag) {
    const dragged = byId.get(ended.id);
    const action = dropActionOf(items, subtreeIds(items, ended.id), ended);
    if (!dragged?.parentId || !action) return;
    const title = dragged.position.title;
    const next =
      action.kind === "manager"
        ? movePosition(root, dragged.id, action.target.id)
        : movePosition(root, dragged.id, dragged.parentId, action.before?.id);
    const message =
      action.kind === "manager"
        ? `“${title}” now reports to “${action.target.position.title}”.`
        : action.before
          ? `Moved “${title}” before “${action.before.position.title}”.`
          : `Moved “${title}” to the end of its row.`;
    if (!next || !apply(next, message)) return;
    // The chart is laid out again, so bring the whole of it back into view.
    clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(
      () => void fitView({ ...FIT_VIEW, duration: 300 }),
      80,
    );
  }

  const nodes: PositionNode[] = items.map((item) => {
    const isMoving = Boolean(moving?.has(item.id));
    return {
      id: item.id,
      type: "position",
      position: {
        x: item.x + (isMoving ? drag!.dx : 0),
        y: item.y + (isMoving ? drag!.dy : 0),
      },
      width: CARD_WIDTH,
      height: item.height,
      selected: item.id === selectedId,
      // The top position has no manager to change.
      draggable: ready && Boolean(item.parentId),
      connectable: false,
      zIndex: isMoving ? 10 : 0,
      ariaLabel: item.position.title,
      data: {
        item,
        isRoot: !item.parentId,
        moving: isMoving,
        dropTarget:
          dropAction?.kind === "manager" && dropAction.target.id === item.id,
        insert:
          dropAction?.kind === "order" && dropAction.marker.id === item.id
            ? dropAction.marker.side
            : undefined,
      },
    };
  });
  const edges: ReportingEdge[] = items
    .filter((item) => item.parentId)
    .map((item) => ({
      id: `${item.parentId}-${item.id}`,
      source: item.parentId!,
      target: item.id,
      targetHandle: item.position.staff ? "side" : undefined,
      type: "reporting",
      selectable: false,
      focusable: false,
      data: { staff: item.position.staff },
    }));

  const summary = [
    `${stats.positions} ${stats.positions === 1 ? "position" : "positions"}`,
    `${stats.people} ${stats.people === 1 ? "person" : "people"}`,
    stats.vacant ? `${stats.vacant} vacant` : "All positions filled",
  ];
  const levels = [
    ...new Set(items.flatMap((item) => item.position.level ?? [])),
  ].sort();
  /** Managers a position can report to: anything outside its own subtree. */
  const parentOptions = (excludeId?: string) => {
    const excluded = excludeId ? subtreeIds(items, excludeId) : undefined;
    return items
      .filter((item) => !excluded?.has(item.id))
      .map((item) => ({
        id: item.id,
        label: `${" ".repeat(item.depth)}${item.position.title}`,
      }));
  };

  const editing = form?.mode === "edit" ? byId.get(form.id) : undefined;
  const sidePanel =
    form?.mode === "create" ? (
      <PositionFormPanel
        key={`create:${form.parentId}:${form.staff}`}
        title={form.staff ? "New staff position" : "New position"}
        initial={{
          title: "",
          staff: form.staff,
          holders: [],
          parentId: form.parentId,
        }}
        parentOptions={parentOptions()}
        levels={levels}
        submitLabel="Add position"
        error={error}
        onSubmit={submit}
        onCancel={() => setForm(undefined)}
      />
    ) : editing ? (
      <PositionFormPanel
        key={`edit:${editing.id}`}
        title="Edit position"
        initial={{
          title: editing.position.title,
          level: editing.position.level,
          staff: Boolean(editing.position.staff),
          holders: editing.position.holders,
          parentId: editing.parentId,
        }}
        parentOptions={editing.parentId ? parentOptions(editing.id) : []}
        levels={levels}
        submitLabel="Save position"
        error={error}
        onSubmit={submit}
        onCancel={() => setForm(undefined)}
      />
    ) : selected ? (
      <PositionPanel
        key={selected.id}
        item={selected}
        manager={manager}
        reports={reports}
        editable={ready}
        onSelect={select}
        onEdit={() => startEdit(selected.id)}
        onAdd={(staff) => startCreate(selected.id, staff)}
        onDelete={
          selected.parentId
            ? () => setPendingDeleteId(selected.id)
            : undefined
        }
        onClose={close}
      />
    ) : undefined;

  const deleteReports = pendingDelete
    ? items.filter((item) => item.parentId === pendingDelete.id).length
    : 0;
  const deleteManager = pendingDelete?.parentId
    ? byId.get(pendingDelete.parentId)
    : undefined;

  return (
    <CrudPage
      title="Organizational Structure"
      currentPage={company.name}
      backHref={ORGANIZATIONAL_STRUCTURE_BASE_PATH}
      sidePanel={sidePanel}
    >
      <Card className="org-chart flex-1 gap-0 overflow-hidden py-0">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-white p-1.5">
            <Image
              src={company.logo}
              alt=""
              width={64}
              height={64}
              className="size-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-heading font-semibold tracking-tight">
              {company.legalName}
            </h2>
            <p className="text-sm text-muted-foreground">{summary.join(" · ")}</p>
          </div>
          {modified && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Reset
            </Button>
          )}
          <div
            role="group"
            aria-label="View controls"
            className="flex items-center gap-1 rounded-lg border bg-background p-1"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Zoom out"
              onClick={() => zoomOut({ duration: 200 })}
            >
              <MinusIcon />
            </Button>
            <span
              aria-live="polite"
              className="w-12 text-center text-sm font-medium tabular-nums"
            >
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Zoom in"
              onClick={() => zoomIn({ duration: 200 })}
            >
              <PlusIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Fit whole structure"
              title="Fit whole structure"
              onClick={() => fitView({ ...FIT_VIEW, duration: 300 })}
            >
              <ScanIcon />
            </Button>
          </div>
        </div>
        {/* The canvas takes the height left in the page (down to the sidebar's
            bottom edge); React Flow needs a sized box, hence the inset layer. */}
        <div className="relative min-h-[28rem] flex-1 bg-muted/30">
          <div className="absolute inset-0">
          <PositionActionsContext
            value={
              ready
                ? {
                    onAdd: (id) => startCreate(id),
                    onEdit: startEdit,
                    onDelete: setPendingDeleteId,
                  }
                : null
            }
          >
            <ReactFlow<PositionNode, ReportingEdge>
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              fitViewOptions={FIT_VIEW}
              minZoom={0.1}
              maxZoom={1.5}
              panOnScroll
              nodesDraggable={ready}
              // A click selects; only a deliberate drag moves a position.
              nodeDragThreshold={6}
              nodesConnectable={false}
              edgesFocusable={false}
              deleteKeyCode={null}
              selectionKeyCode={null}
              multiSelectionKeyCode={null}
              onNodeClick={(_, node) => select(node.id)}
              onNodeDragStart={(_, node) =>
                setDrag({ id: node.id, dx: 0, dy: 0 })
              }
              onNodeDrag={(_, node) => {
                const origin = byId.get(node.id);
                if (!origin) return;
                setDrag({
                  id: node.id,
                  dx: node.position.x - origin.x,
                  dy: node.position.y - origin.y,
                });
              }}
              onNodeDragStop={(_, node) => {
                const origin = byId.get(node.id);
                setDrag(undefined);
                if (!origin) return;
                drop({
                  id: node.id,
                  dx: node.position.x - origin.x,
                  dy: node.position.y - origin.y,
                });
              }}
              onPaneClick={close}
              aria-label={`${company.name} organizational structure`}
            >
              <Background gap={24} size={1} color="var(--border)" />
              <Panel position="bottom-left" className="hidden sm:block">
                <p className="rounded-md bg-background/80 px-2 py-1 text-xs text-muted-foreground backdrop-blur">
                  {!drag
                    ? "Click a card to manage it · Drag a card onto its new manager · Ctrl + scroll to zoom"
                    : dropAction?.kind === "manager"
                      ? `Drop to report to “${dropAction.target.position.title}”`
                      : dropAction?.kind === "order"
                        ? dropAction.before
                          ? `Drop to place before “${dropAction.before.position.title}”`
                          : "Drop to place last in its row"
                        : "Drop on the middle of a card to change the manager, or on a sibling’s edge to reorder"}
                </p>
              </Panel>
              {(notice || error) && (
                <Panel position="top-center">
                  <div
                    role="status"
                    className="flex max-w-[min(32rem,calc(100vw-4rem))] items-center gap-2 rounded-lg border bg-popover py-1.5 pr-1.5 pl-3 text-sm text-popover-foreground shadow-md"
                  >
                    <p
                      className={
                        error && !notice ? "text-destructive" : undefined
                      }
                    >
                      {notice?.message ?? error}
                    </p>
                    {notice?.undo && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (save(notice.undo!)) {
                            setNotice({ message: "Change undone." });
                          }
                        }}
                      >
                        <Undo2Icon data-icon="inline-start" />
                        Undo
                      </Button>
                    )}
                    {notice && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Dismiss"
                        onClick={() => setNotice(undefined)}
                      >
                        <XIcon />
                      </Button>
                    )}
                  </div>
                </Panel>
              )}
            </ReactFlow>
          </PositionActionsContext>
          </div>
        </div>
      </Card>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete “{pendingDelete?.position.title}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteReports > 0
                ? `Its ${deleteReports} direct ${deleteReports === 1 ? "report" : "reports"} will report to “${deleteManager?.position.title}” instead.`
                : "The position is removed from the chart."}{" "}
              {pendingDelete?.position.holders.length
                ? "The people holding it are no longer shown."
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete position
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset this structure?</AlertDialogTitle>
            <AlertDialogDescription>
              Every change made to {company.name} in this browser is removed
              and the default structure is shown again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                const before = root;
                if (!reset()) return;
                setConfirmReset(false);
                close();
                setNotice({ message: "Structure reset.", undo: before });
              }}
            >
              Reset structure
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrudPage>
  );
}

/**
 * Organisation chart page. Pan and zoom the canvas; clicking a card zooms in
 * on it and opens the inline panel, where the position is edited, extended
 * or deleted. Dragging a card onto another makes that one its manager (the
 * whole team moves with it); dropping it beside its siblings reorders them.
 */
export function OrgChart({
  company,
  slug,
  root,
}: {
  company: Company;
  slug: string;
  root: OrgPosition;
}) {
  return (
    <ReactFlowProvider>
      <Chart company={company} slug={slug} initialRoot={root} />
    </ReactFlowProvider>
  );
}
