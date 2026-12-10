"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Background,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useViewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowLeftIcon, MinusIcon, PlusIcon, ScanIcon } from "lucide-react";

import { CrudPage } from "@/components/crud/crud-page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import type { OrgPosition } from "../types/organizational-structure";
import {
  CARD_WIDTH,
  ORGANIZATIONAL_STRUCTURE_BASE_PATH,
  flattenPositions,
  layoutPositions,
  structureStats,
} from "../utils/organizational-structure";
import {
  PositionCard,
  ReportingLine,
  type PositionNode,
  type ReportingEdge,
} from "./org-chart-elements";
import { PositionPanel } from "./position-panel";
import "./org-chart.css";

const nodeTypes = { position: PositionCard };
const edgeTypes = { reporting: ReportingLine };
const FIT_VIEW = { padding: 0.12, maxZoom: 1 };

type Company = { name: string; legalName: string; logo: string };

/** The inline panel slides in over 300ms (CrudPage); zoom once it settles. */
const PANEL_TRANSITION_MS = 340;

function Chart({ company, root }: { company: Company; root: OrgPosition }) {
  const items = layoutPositions(flattenPositions(root));
  const stats = structureStats(root);
  const [selectedId, setSelectedId] = useState<string>();
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { fitView, zoomIn, zoomOut } = useReactFlow<
    PositionNode,
    ReportingEdge
  >();
  const { zoom } = useViewport();

  useEffect(() => () => clearTimeout(focusTimer.current), []);

  const selected = items.find((item) => item.id === selectedId);
  const manager = items.find((item) => item.id === selected?.parentId);
  const reports = items.filter((item) => item.parentId === selectedId);

  /** Show a position in the panel and zoom the chart in on its card. */
  function select(id: string) {
    const panelWasOpen = Boolean(selectedId);
    setSelectedId(id);
    clearTimeout(focusTimer.current);
    // Below md the panel replaces the chart, so there is nothing to zoom.
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    focusTimer.current = setTimeout(
      () => void fitView({ nodes: [{ id }], maxZoom: 1, duration: 400 }),
      panelWasOpen ? 0 : PANEL_TRANSITION_MS,
    );
  }

  function close() {
    clearTimeout(focusTimer.current);
    setSelectedId(undefined);
  }

  const nodes: PositionNode[] = items.map((item) => ({
    id: item.id,
    type: "position",
    position: { x: item.x, y: item.y },
    width: CARD_WIDTH,
    height: item.height,
    selected: item.id === selectedId,
    draggable: false,
    connectable: false,
    ariaLabel: item.position.title,
    data: { item, isRoot: !item.parentId },
  }));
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

  return (
    <CrudPage
      title="Organizational Structure"
      currentPage={company.name}
      actions={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={ORGANIZATIONAL_STRUCTURE_BASE_PATH} />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
      }
      sidePanel={
        selected ? (
          <PositionPanel
            key={selected.id}
            item={selected}
            manager={manager}
            reports={reports}
            onSelect={select}
            onClose={close}
          />
        ) : undefined
      }
    >
      <Card className="org-chart gap-0 overflow-hidden py-0">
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
        <div className="relative h-[calc(100svh-15rem)] min-h-[28rem] bg-muted/30">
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
            nodesDraggable={false}
            nodesConnectable={false}
            edgesFocusable={false}
            deleteKeyCode={null}
            selectionKeyCode={null}
            multiSelectionKeyCode={null}
            onNodeClick={(_, node) => select(node.id)}
            onPaneClick={close}
            aria-label={`${company.name} organizational structure`}
          >
            <Background gap={24} size={1} color="var(--border)" />
            <Panel position="bottom-left" className="hidden sm:block">
              <p className="rounded-md bg-background/80 px-2 py-1 text-xs text-muted-foreground backdrop-blur">
                Drag to pan · Ctrl + scroll to zoom · Click a card for details
              </p>
            </Panel>
          </ReactFlow>
        </div>
      </Card>
    </CrudPage>
  );
}

/**
 * View-only organisation chart page: pan and zoom the canvas; clicking a
 * card zooms in on it and opens an inline panel with everyone holding that
 * position and the lines around it.
 */
export function OrgChart(props: { company: Company; root: OrgPosition }) {
  return (
    <ReactFlowProvider>
      <Chart {...props} />
    </ReactFlowProvider>
  );
}
